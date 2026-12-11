import { useSearchParams } from "react-router";
import { MenuItem } from "../components/MenuItem";
import { Order } from "../components/OrderForm";
import { CafeInspiration } from "../components/CafeInspiration";

export default function Menu({ menu, order, totalItems, onAdd, onRemove, onPlaceOrder }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") ?? "drink";

  const visibleItems =
    category === "all" ? menu : menu.filter(item => item.category === "drink");

  return (
    <div>
      <h2>Today's Menu</h2>

      <label htmlFor="menu-category">Show: </label>
      <select
        id="menu-category"
        value={category}
        onChange={e => setSearchParams({ category: e.target.value })}
      >
        <option value="drink">Drinks Only</option>
        <option value="all">All Items</option>
      </select>

      {visibleItems.map(item => (
        <MenuItem
          key={item.id}
          id={item.id}
          name={item.name}
          description={item.description}
          price={item.price}
          available={item.available}
          count={order[item.id] ?? 0}
          onAdd={() => onAdd(item.id)}
          onRemove={() => onRemove(item.id)}
        />
      ))}

      <Order totalItems={totalItems} onPlaceOrder={onPlaceOrder} />
      <CafeInspiration />
    </div>
  );
}