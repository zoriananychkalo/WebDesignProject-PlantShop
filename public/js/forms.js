document.querySelectorAll('form').forEach((form) => {
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    // the checkout form also empties the cart and hides the order list
    if (form.id === 'checkout-form') {
      clearCart();
      document.querySelector('#order-summary').hidden = true;
    }

    // the success message is the element right after the form
    const message = form.nextElementSibling;
    form.hidden = true;
    message.hidden = false;
    message.focus(); // move keyboard focus to the message
  });
});