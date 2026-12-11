import { Link } from "react-router";

export default function Home() {
  return (
    <div>
      <h2>Welcome to Campus Cafe</h2>
      <p>Food and such for eating and such</p>
      <Link to="/menu">View Menu</Link>
    </div>
  );
}