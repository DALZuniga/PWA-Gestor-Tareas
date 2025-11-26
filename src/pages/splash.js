export function SplashPage() {
  const c = document.createElement("div");
  c.className = "splash-screen fade-in";

  c.innerHTML = `
    <div class="splash-content">
      <img src="img/edit.png" class="splash-logo">
      <h1 class="splash-title">Bloc de notas</h1>
    </div>
  `;

  return c;
}
