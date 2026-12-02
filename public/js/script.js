//make connection
const socket = io();
const chatForm = document.getElementById("composer");
const status = document.getElementById("status");
const messages = document.getElementById("messages");
const messageInput = document.getElementById("message");
const userInput = document.getElementById("user");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const displayName = document.getElementById("chat__name");
const feedback = document.getElementById("feedback");
const menuCard = document.getElementById("order-menu-card");
const userName = document.getElementById("chat__name");
const selectedItems = [];
const menuItems = document.querySelectorAll(".menu-item");
const singleMenu = document.querySelector(".menu-item");
const currentOrder = document.getElementById("current-order-card");
const orderHistory = document.getElementById("order-history-card");
let userData;
let cart = [];
let  = [];
let isCheckedIn = false;

function showCurrentOrder() {
  setHidden(currentOrder, false);
  currentOrder.open = true;
  setHidden(menuCard, true);
  setHidden(userInput, true);
  setHidden(phoneInput, true);
  setHidden(emailInput, true);
  const list = document.getElementById("current-order-items");
  const totalContainer = document.getElementById("current-order-total");
  const totalAmount = document.getElementById("current-order-total-amount");
  list.innerHTML = "";
  if (!cart.length) {
    list.innerHTML = '<li class="menu-card__item">Your order is empty.</li>';
    setHidden(totalContainer, true);
    return;
  }

  const lookup = {};
  menuItems.forEach((btn) => {
    lookup[btn.dataset.id] = {
      name: btn.dataset.name,
      price: Number(btn.dataset.price),
    };
  });
  let total = 0;
  // console.log("Cart:", cart);
  // console.log("Lookup:", lookup);

  cart.forEach(({ menuItem, quantity }) => {
    const item = lookup[menuItem];
    // console.log("Matching item:", item);
    if (!item) return;

    const subtotal = item.price * quantity;
    total += subtotal;
    const itemElement = document.createElement("div");
    itemElement.className = "menu-card__item";

    const qty = document.createElement("span");
    qty.className = "menu-card__code";
    qty.textContent = quantity + "x";

    const nameEl = document.createElement("span");
    nameEl.textContent = item.name;

    const priceEl = document.createElement("span");
    priceEl.style.marginLeft = "auto";
    priceEl.textContent = "#" + subtotal.toLocaleString("en-NG");

    itemElement.append(qty, nameEl, priceEl);
    list.appendChild(itemElement);
  });
  totalAmount.textContent = `₦${total.toLocaleString("en-NG")}`;
  setHidden(totalContainer, false);
}

function showOrderHistory(previousOrders){
  setHidden(orderHistory, false);
  orderHistory.open = true
  setHidden(menuCard, true);
  setHidden(userInput, true);
  setHidden(phoneInput, true);
  setHidden(emailInput, true);
  setHidden(currentOrder,true);
  const list = document.getElementById("current-order-history");
  const totalContainer = document.getElementById("order-history-total");
  const totalAmount = document.getElementById("order-history-total-amount");
  list.innerHTML ="";
  if(!previousOrders || !previousOrders.orders.length){
    list.innerHTML = `
    <div class="menu-card_item">
      You have no previous orders.
    </div>
    `
    setHidden(totalContainer, true);
    return;
  }
  previousOrders.orders.forEach((order, index) => {
    const heading = document.createElement("div");
    heading.className = "menu-card__item";
    heading.innerHTML = `<strong>Order ${index + 1}</strong>`;

    list.appendChild(heading);

    order.menuItems.forEach(({name,quantity}) => {
      const itemElement = document.createElement("div");
      itemElement.className = "menu-card__item";
      //render quantity
      const qty = document.createElement("span");
      qty.className = "menu-card__code";
      qty.textContent = quantity + "x";

      //render order  name
      const nameEl = document.createElement("span");
      nameEl.textContent = name;
      itemElement.append(qty, nameEl);
      list.appendChild(itemElement);

      //render amount
      const total = document.createElement("div");
      total.className = "order-total";
      const totalLabel = document.createElement("span");

      //render total
      const totalPrice = document.createElement("span");
      totalPrice.textContent = `₦${order.totalAmount.toLocaleString("en-NG")}`;
      total.append(totalLabel, totalPrice);
      list.appendChild(total);

    })
    setHidden(totalContainer, true);
  })

}

function displayOrder() {
  messageInput.placeholder = "Click to order and Enter 99 to checkout order";
  const menuContainer = document.querySelector(".menu-items");
  //prevents duplicate event listeners
  if (menuContainer.dataset.listenerAttached === "true") return;
  menuContainer.dataset.listenerAttached = "true";
  menuContainer.addEventListener("click", (e) => {
    const cartButton = e.target.closest(".menu-item__cart");
    if (!cartButton) return;
    e.preventDefault();
    e.stopPropagation();
    // console.log("Cart-clicked");
    // const item = cartButton.closest(".menu-item");
    const confirmOrder = confirm("Do you want to place this order?");
    if (!confirmOrder) return;
    const item = cartButton.closest(".menu-item");
    const quantity = Number(item.querySelector(".menu-item__quantity").value);
    const orderData = {
      menuItem: item.dataset.id,
      quantity: quantity,
    };
    //check if item in cart
    const existingOrder = cart.find(
      (product) => product.menuItem === orderData.menuItem,
    );
    //if data exist and the quantity
    if (existingOrder) {
      existingOrder.quantity += orderData.quantity;
    } else {
      cart.push(orderData);
    }
    // console.log("Current cart:", cart);
  });
}

function setHidden(element, hidden) {
  if (!element) return;
  element.hidden = hidden;
  element.classList.toggle("hidden", hidden);
}

socket.on("connect", () => {
  // console.log("Connected", socket.id);
});

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const promptNumber = Number(messageInput.value.trim());
  userData = emailInput.value.trim();
  const payload = {
    name: userInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
  };
  if (promptNumber === 1) {
    setHidden(userInput, true);
    setHidden(emailInput, true);
    setHidden(phoneInput, true);
    setHidden(currentOrder, true);
    setHidden(orderHistory, true);
    // if (isCheckedIn) {
    //   setHidden(currentOrder, true);
    //   setHidden(menuCard, true);
    //   menuCard.open = true;
    //   return;
    // }
    // console.log(payload);
    if (payload.name && payload.email && payload.phone) {
      socket.emit("user:checkIn", payload, (response) => {
        if (!response) {
          console.log("No response from server");
          return;
        }
        if (response.success) {
          // isCheckedIn = true;
          userName.textContent = response.data.name;
          setHidden(menuCard, false);
          setHidden(userInput, true);
          setHidden(phoneInput, true);
          setHidden(emailInput, true);
          // console.log("User registered successfully:", response.data);
          displayOrder();
        } else {
          console.log(response.message);
        }
      });
    }
  } else if (promptNumber === 97) {
    setHidden(orderHistory,true);
    showCurrentOrder();
    // isCheckedIn = false;
  }
  else if (promptNumber === 0){
    cart.length = 0;
    cart = [];
    showCurrentOrder();
    console.log('Cart cleared:', cart)
    // isCheckedIn = false;
  }
  else if (promptNumber === 99){
    setHidden(orderHistory, true);
    const payload = {
      email: emailInput.value.trim().toLowerCase(),
      menuItems: cart
    }
    if(cart.length <= 0){
      showCurrentOrder();
      // isCheckedIn = false;
    }
    console.log(payload);
    socket.emit("user:checkOut", payload, (response) => {
      if(!response){
        console.log("No response from server");
        return;
      }
      if(response.success){
        // console.log("Order created:", response.data.orderId);
        // console.log("Payment reference:", response.data.reference);
        // console.log("authorizationUrl", response.data.authorizationUrl)
        window.location.href = response.data.authorizationUrl;
        // cart  = [];
      } else{
        console.log(response.message)
      }
    });
  }
  else if(promptNumber === 98){
    const payload = {
      email: emailInput.value.trim().toLowerCase()
    }
    console.log(payload);
    socket.emit("user:previousOrder", payload, (response) => {
      if(!response){
        console.log("No response from server");
        return;
      }
      if(response.success){
        // isCheckedIn = true;
        setHidden(menuCard, true);
        setHidden(userInput, true);
        setHidden(phoneInput, true);
        setHidden(emailInput, true);
        // console.log(response.data.previousOrders)
        showOrderHistory(response.data.previousOrders);
      }
    })

  }

});


