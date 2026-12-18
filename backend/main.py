import os
import uuid
from contextlib import asynccontextmanager
from typing import List

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from ai_agent.observability import check_langfuse_connection
from ai_agent.orchestrator import run_orchestrator
from auth import (
    create_access_token,
    get_current_admin,
    get_current_user,
    hash_password,
    verify_password,
)
from database import Base, SessionLocal, engine, get_db
from models import Cart, CartItem, Order, OrderItem, Product, ReturnRequest, User, utc_now
from schemas import (
    AdminOrderResponse,
    CartAddRequest,
    CartItemResponse,
    CartResponse,
    ChatRequest,
    ChatResponse,
    LoginRequest,
    OrderCreateRequest,
    OrderResponse,
    ProductCreate,
    ProductResponse,
    ProductUpdate,
    RegisterRequest,
    ReturnRequestBody,
    TokenResponse,
    UserResponse,
)
from services import (
    add_item_to_cart,
    get_all_orders_data,
    get_user_cart_data,
    get_user_orders_data,
    list_products_data,
    request_order_return,
)

SAMPLE_PRODUCTS = [
    {
        "name": "Wireless Headphones",
        "description": "Comfortable over-ear headphones with clear sound and 20-hour battery life.",
        "price": 59.99,
        "stock": 15,
        "image_url": "https://commons.wikimedia.org/wiki/Special:FilePath/Earphones_BW_2011-12-10_15-49-08.JPG?width=600",
    },
    {
        "name": "Smart Watch",
        "description": "Track daily steps, heart rate, and notifications on a bright display.",
        "price": 89.99,
        "stock": 12,
        "image_url": "https://commons.wikimedia.org/wiki/Special:FilePath/Smart_Watch.jpg?width=600",
    },
    {
        "name": "Ceramic Coffee Mug",
        "description": "Minimalist 350ml ceramic mug for hot coffee or tea.",
        "price": 14.99,
        "stock": 30,
        "image_url": "https://commons.wikimedia.org/wiki/Special:FilePath/A_small_cup_of_coffee.JPG?width=600",
    },
    {
        "name": "Bluetooth Speaker",
        "description": "Portable waterproof Bluetooth speaker with deep bass and 12-hour playtime.",
        "price": 49.99,
        "stock": 18,
        "image_url": "https://commons.wikimedia.org/wiki/Special:FilePath/JBL_Flip_3_bluetooth_speaker_(DSCF2653).jpg?width=600",
    },
]

DEMO_ACCOUNTS = [
    {"name": "Demo User", "email": "user@shop.com", "password": "User@123", "is_admin": False},
    {"name": "Demo Admin", "email": "admin@shop.com", "password": "Admin@123", "is_admin": True},
]


def seed_initial_data() -> None:
    """Insert sample products and demo accounts if they do not exist."""
    db = SessionLocal()
    try:
        if db.query(Product).count() == 0:
            for item in SAMPLE_PRODUCTS:
                db.add(Product(**item))

        for account in DEMO_ACCOUNTS:
            existing = db.query(User).filter(User.email == account["email"]).first()
            if not existing:
                db.add(
                    User(
                        name=account["name"],
                        email=account["email"],
                        password_hash=hash_password(account["password"]),
                        is_admin=account["is_admin"],
                    )
                )
        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_initial_data()
    check_langfuse_connection()
    yield


app = FastAPI(title="ShopEasy API", lifespan=lifespan)

cors_origins_raw = os.getenv(
    "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
)
cors_origins = [origin.strip() for origin in cors_origins_raw.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _build_cart_response(cart: Cart | None) -> CartResponse:
    if not cart or not cart.items:
        return CartResponse(items=[], total=0.0)

    items = []
    total = 0.0
    for ci in cart.items:
        subtotal = round(ci.product.price * ci.quantity, 2)
        total += subtotal
        items.append(
            CartItemResponse(
                id=ci.id,
                product_id=ci.product_id,
                product_name=ci.product.name,
                price=ci.product.price,
                quantity=ci.quantity,
                subtotal=subtotal,
                stock=ci.product.stock,
                image_url=ci.product.image_url,
            )
        )
    return CartResponse(items=items, total=round(total, 2))


def _serialize_order(order: Order) -> OrderResponse:
    return OrderResponse(
        id=order.id,
        total=order.total,
        status=order.status,
        created_at=order.created_at,
        full_name=order.full_name,
        phone=order.phone,
        address=order.address,
        city=order.city,
        postal_code=order.postal_code,
        items=order.items,
        return_reason=order.return_request.reason if order.return_request else None,
        return_status=order.return_request.status if order.return_request else None,
    )


def _serialize_admin_order(order: Order) -> AdminOrderResponse:
    base = _serialize_order(order)
    return AdminOrderResponse(
        **base.model_dump(),
        user_name=order.user.name,
        user_email=order.user.email,
    )


@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    """Verify API and Neon PostgreSQL database connectivity."""
    try:
        db.execute(text("SELECT 1"))
        return {"status": "ok", "database": "connected"}
    except Exception:
        raise HTTPException(status_code=500, detail="Database connection failed")


@app.post("/api/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    """Register a new customer account with a hashed password."""
    email = payload.email.lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    user = User(
        name=payload.name.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        is_admin=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@app.post("/api/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate a user and return a JWT token, role flag, and name."""
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    token = create_access_token(user)
    return TokenResponse(
        access_token=token,
        is_admin=user.is_admin,
        name=user.name,
    )


@app.get("/api/products", response_model=List[ProductResponse])
def list_products(db: Session = Depends(get_db)):
    """List all products."""
    return list_products_data(db)


@app.post("/api/products", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    """Create a new product (admin only)."""
    product = Product(
        name=payload.name.strip(),
        description=payload.description.strip() if payload.description else None,
        price=round(payload.price, 2),
        stock=payload.stock,
        image_url=payload.image_url.strip() if payload.image_url else None,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@app.put("/api/products/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    """Update an existing product (admin only)."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    product.name = payload.name.strip()
    product.description = payload.description.strip() if payload.description else None
    product.price = round(payload.price, 2)
    product.stock = payload.stock
    product.image_url = payload.image_url.strip() if payload.image_url else None
    db.commit()
    db.refresh(product)
    return product


@app.post("/api/cart", response_model=CartResponse)
def add_to_cart(
    payload: CartAddRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Add a product to the logged-in user's cart without exceeding stock."""
    cart = add_item_to_cart(db, current_user.id, payload.product_id, payload.quantity)
    return _build_cart_response(cart)


@app.get("/api/cart", response_model=CartResponse)
def get_cart(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """View the logged-in user's cart items and total."""
    cart = get_user_cart_data(db, current_user.id)
    return _build_cart_response(cart)


@app.post("/api/orders", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def place_order(
    payload: OrderCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Convert the user's cart into an order, reduce stock, and empty the cart atomically."""
    cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if not cart or not cart.items:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cart is empty")

    try:
        total = 0.0
        for ci in cart.items:
            product = db.query(Product).filter(Product.id == ci.product_id).with_for_update().first()
            if not product or product.stock < ci.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient stock for {ci.product.name}",
                )
            total += product.price * ci.quantity

        order = Order(
            user_id=current_user.id,
            total=round(total, 2),
            status="Placed",
            full_name=payload.full_name.strip(),
            phone=payload.phone.strip(),
            address=payload.address.strip(),
            city=payload.city.strip(),
            postal_code=payload.postal_code.strip(),
        )
        db.add(order)
        db.flush()

        for ci in cart.items:
            product = db.query(Product).filter(Product.id == ci.product_id).first()
            db.add(
                OrderItem(
                    order_id=order.id,
                    product_id=product.id,
                    product_name=product.name,
                    price=product.price,
                    quantity=ci.quantity,
                )
            )
            product.stock -= ci.quantity

        db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
        db.commit()
        db.refresh(order)
        return _serialize_order(order)
    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Could not place order")


@app.get("/api/orders", response_model=List[OrderResponse])
def get_my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List the logged-in user's orders, newest first."""
    orders = get_user_orders_data(db, current_user.id)
    return [_serialize_order(order) for order in orders]


@app.post("/api/orders/{order_id}/return", response_model=OrderResponse)
def request_return(
    order_id: int,
    payload: ReturnRequestBody = ReturnRequestBody(),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Request a return for the user's own Placed order."""
    order = request_order_return(db, current_user.id, order_id, payload.reason)
    return _serialize_order(order)


@app.get("/api/admin/orders", response_model=List[AdminOrderResponse])
def admin_list_orders(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    """List all orders with user details and return info, newest first (admin only)."""
    orders = get_all_orders_data(db)
    return [_serialize_admin_order(order) for order in orders]


@app.post("/api/admin/orders/{order_id}/return/approve", response_model=AdminOrderResponse)
def admin_approve_return(
    order_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Approve a return request, restore stock, and mark order Returned (admin only)."""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    if order.status != "Return Requested" or not order.return_request:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order does not have a pending return request",
        )

    try:
        order.status = "Returned"
        order.return_request.status = "Approved"
        order.return_request.decided_at = utc_now()
        order.return_request.decided_by = current_admin.id

        for item in order.items:
            product = db.query(Product).filter(Product.id == item.product_id).with_for_update().first()
            if product:
                product.stock += item.quantity

        db.commit()
        db.refresh(order)
        return _serialize_admin_order(order)
    except Exception:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Could not approve return")


@app.post("/api/admin/orders/{order_id}/return/reject", response_model=AdminOrderResponse)
def admin_reject_return(
    order_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Reject a return request and mark order Return Rejected (admin only)."""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    if order.status != "Return Requested" or not order.return_request:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order does not have a pending return request",
        )

    order.status = "Return Rejected"
    order.return_request.status = "Rejected"
    order.return_request.decided_at = utc_now()
    order.return_request.decided_by = current_admin.id
    db.commit()
    db.refresh(order)
    return _serialize_admin_order(order)


@app.post("/api/chat", response_model=ChatResponse)
def chat_endpoint(
    payload: ChatRequest,
    current_user: User = Depends(get_current_user),
):
    """Route a logged-in user's or admin's question through the Shop Assistant orchestrator."""
    question = payload.question.strip()
    if not question:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Please enter a question")

    try:
        result = run_orchestrator(
            question=question,
            user_id=current_user.id,
            is_admin=current_user.is_admin,
            request_id=str(uuid.uuid4()),
        )
        return ChatResponse(**result)
    except Exception:
        return ChatResponse(
            answer="The Shop Assistant is temporarily unavailable. Please try again later.",
            sources=[],
        )
