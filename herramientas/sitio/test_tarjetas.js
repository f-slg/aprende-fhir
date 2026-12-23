// Pruebas del repaso espaciado. Uso: node --test herramientas/sitio/test_tarjetas.js
const test = require("node:test");
const assert = require("node:assert");
const { calificar, cola, sumar, normalizar } = require("./guiones/tarjetas.js");

test("«Bien» alarga el intervalo y se detiene en 90 días", () => {
  let e, hoy = "2026-01-01";
  const dias = [];
  for (let i = 0; i < 7; i++) {
    const antes = hoy;
    e = calificar(e, "bien", hoy);
    hoy = e.vence;
    dias.push(Math.round((Date.parse(hoy) - Date.parse(antes)) / 864e5));
  }
  assert.deepEqual(dias, [3, 7, 14, 30, 60, 90, 90]);
});

test("«Me costó» vuelve mañana y «No la sabía» hoy, desde el principio", () => {
  assert.deepEqual(calificar({ nivel: 3, vence: "x" }, "costo", "2026-02-28"), { nivel: 2, vence: "2026-03-01" });
  assert.deepEqual(calificar({ nivel: 3, vence: "x" }, "no", "2026-02-28"), { nivel: 0, vence: "2026-02-28" });
  assert.equal(sumar("2026-12-31", 1), "2027-01-01");
});

test("la cola respeta el módulo, los vencimientos y el cupo de nuevas", () => {
  const t = [["a", 1], ["b", 1], ["c", 1], ["d", 1], ["e", 2]].map(([id, m]) => ({ id, m }));
  const p = { tarjetas: { a: { nivel: 1, vence: "2026-01-05" }, b: { nivel: 1, vence: "2026-01-02" },
                          c: { nivel: 1, vence: "2026-01-09" } } };
  const ids = (hasta, cupo) => cola(t, p, hasta, "2026-01-05", cupo).map((x) => x.id);
  assert.deepEqual(ids(1, 10), ["b", "a", "d"]);
  assert.deepEqual(ids(2, 1), ["b", "a", "d"]);
  assert.deepEqual(ids(2, -3), ["b", "a"]);
});

test("un progreso dañado no rompe la página", () => {
  assert.deepEqual(normalizar(null).tarjetas, {});
  assert.deepEqual(normalizar({ tarjetas: { a: { nivel: 99, vence: "2026-01-01" }, b: null } }).tarjetas, {});
});
