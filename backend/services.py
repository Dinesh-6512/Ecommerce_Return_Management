from typing import List, Optional

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from models import Cart, CartItem, Order, OrderItem, Product, ReturnRequest


def list_products_data(db: Session) -> List[Product]:
    """Return all products ordered by id."""
    return db.query(Product).order_by(Product.id.asc()).all()


def get_user_cart_data(db: Session, user_id: int) -> Optional[Cart]:
    """Return the user's cart or None."""
    return db.query(Cart).filter(Cart.user_id == user_id).first()


def add_item_to_cart(db: Session, user_id: int, product_id: int, quantity: int) -> Cart:
    """Add quantity of a product to the user's cart without exceeding stock."""
    if quantity <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Quantity must be at least 1",
        )

    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    cart = db.query(Cart).filter(Cart.user_id == user_id).first()
    if not cart:
        cart = Cart(user_id=user_id)
        db.add(cart)
        db.flush()

    cart_item = (
        db.query(CartItem)
        .filter(CartItem.cart_id == cart.id, CartItem.product_id == product.id)
        .first()
    )
    new_quantity = (cart_item.quantity if cart_item else 0) + quantity
    if new_quantity > product.stock:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Requested quantity exceeds available stock",
        )

    if cart_item:
        cart_item.quantity = new_quantity
    else:
        db.add(CartItem(cart_id=cart.id, product_id=product.id, quantity=quantity))

    db.commit()
    db.refresh(cart)
    return cart


def get_user_orders_data(db: Session, user_id: int) -> List[Order]:
    """Return a user's own orders, newest first."""
    return (
        db.query(Order)
        .filter(Order.user_id == user_id)
        .order_by(Order.created_at.desc(), Order.id.desc())
        .all()
    )


def get_all_orders_data(db: Session) -> List[Order]:
    """Return all orders, newest first."""
    return db.query(Order).order_by(Order.created_at.desc(), Order.id.desc()).all()


def request_order_return(
    db: Session, user_id: int, order_id: int, reason: Optional[str] = None
) -> Order:
    """Create a return request for a user's own Placed order."""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    if order.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized for this order"
        )
    if order.status != "Placed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Return can only be requested for Placed orders",
        )

    order.status = "Return Requested"
    reason_text = reason.strip() if reason else None
    db.add(
        ReturnRequest(
            order_id=order.id,
            user_id=user_id,
            reason=reason_text,
            status="Requested",
        )
    )
    db.commit()
    db.refresh(order)
    return order
