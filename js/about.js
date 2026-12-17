let nendoElm = document.getElementById("nendo");
let annivElm = document.getElementById("anniv");
let today = new Date();
let nendo = today.getFullYear();
if (today.getMonth() <= 3) {
  nendo--;
}
nendoElm.textContent = nendo;
annivElm.textContent = nendo - 2008;
