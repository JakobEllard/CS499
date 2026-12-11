import { Link } from "react-router";

export function MenuItem({ id, name, description, price, available, count, onAdd, onRemove }) {
    return (
        <div className="menu-item">
            <h3>{name}</h3>
            <p>{description}</p>
            <p className="price">${price}</p>

            {count > 0 && <p className="order-count">In your order: {count}</p>}

            {available ? (
                <button onClick={onAdd}>Add to Order</button>
            ) : (
                <p className="sold-out">Sold out</p>
            )}

            {count > 0 && <button onClick={onRemove}>Remove</button>}

            <p>
                <Link to={`/menu/${id}`}>View Details</Link>
            </p>
        </div>
    );
}

export function Footer() {
    return (
        <p>
            Open 7am to 5pm in the Student Union
        </p>
    );
}