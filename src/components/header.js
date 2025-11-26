export function Header() {
  const h = document.createElement("header");
  h.className = "app-header glass";

  h.innerHTML = `
    <h1 class="header-title">Todas tus notas a un clik de distancia</h1>
  `;

  return h;
}
