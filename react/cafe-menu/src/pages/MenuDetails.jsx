import { useParams, Link } from "react-router";

export default function MenuDetails({ menu }) {
  const { itemId } = useParams();
  const item = menu.find(item => String(item.id) === itemId);

  if (!item) {
    return (
      <div>
        <h2>Menu Item Not Found</h2>
        <Link to="/menu">Back to Menu</Link>
      </div>
    );
  }

  return (
    <div>
      <h2>{item.name}</h2>
      <p>{item.description}</p>
      <p className="price">${item.price.toFixed(2)}</p>
      <p className={item.available ? "" : "sold-out"}>
        {item.available ? "Available" : "Sold out"}
      </p>
      <Link to="/menu">Back to Menu</Link>
    </div>
  );
}