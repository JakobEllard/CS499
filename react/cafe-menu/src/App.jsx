import { useState } from "react";
import { MenuItem, Footer } from "./components/MenuItem";
import { Order } from "./components/OrderForm";
import { menu } from "./data";
import { Routes, Route, NavLink } from 'react-router';


export default function App() {
  const [showDrinksOnly, setShowDrinksOnly] = useState(true);

  const [order, setOrder] = useState({});
  const totalItems = Object.values(order).reduce((sum, quantity) => sum + quantity, 0);


  function addToOrder(id) {
    setOrder(prev => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }

  
  function placeOrder(customerName) {
    alert("Order placed for " + customerName + "! " + totalItems + " item(s).");   
    setOrder({});
  }


  function removeFromOrder(id) {
    setOrder(prev => ({ ...prev, [id]: Math.max(0, (prev[id] ?? 0) - 1) }));
  }

  


  const drinks = menu.filter(item => item.category === 'drink');
  
  //ternary
  const visibleItems = showDrinksOnly ? drinks : menu;
 

  const itemList = visibleItems.map(item => (
    <MenuItem
      key={item.name}
      name={item.name}
      description={item.description}
      price={item.price}
      available={item.available}
      onRemove={() => removeFromOrder(item.id)}
      onAdd={() => addToOrder(item.id)}
      count={order[item.id] ?? 0}
    />
  ));

  return (
    <div className="page">


        <nav>
      <NavLink to="/" end>Home</NavLink>
      {' | '}
      <NavLink to="/menu">Menu</NavLink>
      {' | '}
      <NavLink to="/about">About</NavLink>
      </nav>

    <Routes>
      <Route path="/" element={<Home />} />
        <Route
 path="/menu"
 element={
 <MenuItem
      key={item.name}
      name={item.name}
      description={item.description}
      price={item.price}
      available={item.available}
      onRemove={() => removeFromOrder(item.id)}
      onAdd={() => addToOrder(item.id)}
      count={order[item.id] ?? 0}
    />
 }
 />
 <Route path="/about" element={<About />} />
 <Route
 path="*"
 element={<h2>404 - Page Not Found</h2>}/>
 </Routes>

      <h1>Campus Cafe</h1>
      <p className="tagline">Fresh coffee between classes</p>
      <h2>Today's Menu</h2>


      <div>
        <Footer />
      </div>
    </div>
  );
}