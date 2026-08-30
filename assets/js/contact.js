/* Contact page: mailto form handler (moved out of an inline <script> tag in
   contact.html so the site can run under a strict script-src CSP with no
   'unsafe-inline'). Behavior is unchanged from the original inline version. */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = this.name, phone = this.phone, msg = this.message;
    let valid = true;
    [name, phone, msg].forEach(input => {
      const wrap = input.closest(".field");
      if (!input.value.trim()) { wrap.classList.add("invalid"); valid = false; }
      else wrap.classList.remove("invalid");
    });
    if (!valid) return;
    const body = encodeURIComponent(
      `Nombre: ${name.value}\nTeléfono: ${phone.value}\nEmail: ${this.email.value || "-"}\n\nMensaje:\n${msg.value}`
    );
    window.location.href = `mailto:fullshopvallefertil@gmail.com?subject=${encodeURIComponent("Consulta desde la web")}&body=${body}`;
    showToast("Abriendo tu cliente de email...");
  });
});
