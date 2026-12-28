// Keep standard HTML form delivery when scripts are disabled.
const enquiry = document.querySelector('form[data-delivery]');
if (enquiry) {
  const status = document.getElementById('delivery');
  const send = enquiry.querySelector('button[type=submit]');
  let sending = false;
  enquiry.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    sending = true;
    send.disabled = true;
    status.textContent = "Sending your enquiry…";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
      const result = await fetch(enquiry.action, {
        method: "POST",
        headers: {Accept: "application/json"},
        body: new FormData(enquiry),
        signal: controller.signal
      });
      const data = await result.json();
      if (!result.ok || data.errors?.length || data.ok === false) throw Error();
      enquiry.reset();
      status.textContent = "Thank you. Your enquiry was sent. We’ll follow up using the details you provided.";
      send.hidden = true;
    } catch {
      status.textContent = "We couldn’t confirm delivery. Your message is still here. Try again or email ";
      const link = document.createElement("a");
      link.href = "mailto:contact@projectory.in";
      link.textContent = "contact@projectory.in";
      status.append(link, ".");
      sending = false;
      send.disabled = false;
    } finally {
      clearTimeout(timer);
      status.focus();
    }
  });
}
