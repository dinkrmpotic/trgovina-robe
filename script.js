document.addEventListener("DOMContentLoaded", function () {
  const proizvodi = [
    { naziv: "Majica", cijena: 19.99 },
    { naziv: "Hlače", cijena: 34.5 },
    { naziv: "Tenisice", cijena: 59.0 },
    { naziv: "Ruksak", cijena: 27.4 },
    { naziv: "Kapa", cijena: 11.2 }
  ];

  let kosarica = {};

  const productsDiv = document.getElementById("products");
  const listaKosarice = document.getElementById("lista-kosarice");
  const ukupno = document.getElementById("ukupno");
  const poruka = document.getElementById("poruka");
  const brojStavki = document.getElementById("broj-stavki");
  const kosaricaModal = document.getElementById("kosarica-modal");
  const otvoriKosaricu = document.getElementById("otvori-kosaricu");
  const zatvoriKosaricu = document.getElementById("zatvori-kosaricu");
  const checkoutModal = document.getElementById("checkout-modal");
  const zatvoriModal = document.getElementById("zatvori-modal");

  function prikaziProizvode() {
    productsDiv.innerHTML = "";

    for (let i = 0; i < proizvodi.length; i++) {
      productsDiv.innerHTML +=
        '<div class="product">' +
        '<div><p><strong>' + proizvodi[i].naziv + '</strong></p><p>' +
        proizvodi[i].cijena.toFixed(2) +
        ' EUR</p></div>' +
        '<button class="dodaj" data-index="' + i + '">Dodaj u košaricu</button>' +
        "</div>";
    }

    const gumbiDodaj = document.querySelectorAll(".dodaj");
    gumbiDodaj.forEach(function (gumb) {
      gumb.addEventListener("click", function () {
        const index = Number(gumb.getAttribute("data-index"));
        const proizvod = proizvodi[index];

        if (!kosarica[proizvod.naziv]) {
          kosarica[proizvod.naziv] = {
            naziv: proizvod.naziv,
            cijena: proizvod.cijena,
            kolicina: 0
          };
        }

        kosarica[proizvod.naziv].kolicina += 1;
        iscrtajKosaricu();
      });
    });
  }

  function iscrtajKosaricu() {
    listaKosarice.innerHTML = "";
    let suma = 0;
    let brojKomada = 0;
    const stavke = Object.values(kosarica);

    for (let i = 0; i < stavke.length; i++) {
      const stavka = stavke[i];
      const red =
        '<li>' +
        '<span class="item-text">' + stavka.kolicina + "x " + stavka.naziv + " - " + (stavka.cijena * stavka.kolicina).toFixed(2) + ' EUR</span>' +
        '<div class="kolicina-kontrole">' +
        '<button class="minus-btn" data-naziv="' + stavka.naziv + '" type="button" aria-label="Smanji količinu">-</button>' +
        '<button class="plus-btn" data-naziv="' + stavka.naziv + '" type="button" aria-label="Povećaj količinu">+</button>' +
        '</div>' +
        "</li>";

      listaKosarice.innerHTML += red;
      suma += stavka.cijena * stavka.kolicina;
      brojKomada += stavka.kolicina;
    }

    if (stavke.length === 0) {
      listaKosarice.innerHTML = "<li>Košarica je trenutno prazna.</li>";
    }

    ukupno.innerText = "Ukupno: " + suma.toFixed(2) + " EUR";
    brojStavki.innerText = String(brojKomada);

    const gumbiMinus = document.querySelectorAll(".minus-btn");
    gumbiMinus.forEach(function (gumb) {
      gumb.addEventListener("click", function () {
        smanjiStavku(gumb.getAttribute("data-naziv"));
      });
    });

    const gumbiPlus = document.querySelectorAll(".plus-btn");
    gumbiPlus.forEach(function (gumb) {
      gumb.addEventListener("click", function () {
        povecajStavku(gumb.getAttribute("data-naziv"));
      });
    });
  }

  function smanjiStavku(naziv) {
    if (!kosarica[naziv]) {
      return;
    }

    kosarica[naziv].kolicina -= 1;

    if (kosarica[naziv].kolicina <= 0) {
      delete kosarica[naziv];
    }

    iscrtajKosaricu();
  }

  function povecajStavku(naziv) {
    if (!kosarica[naziv]) {
      return;
    }

    kosarica[naziv].kolicina += 1;
    iscrtajKosaricu();
  }

  function obrisiSve() {
    kosarica = {};
    iscrtajKosaricu();
  }

  function otvoriKosaricaModal() {
    kosaricaModal.classList.add("otvoren");
  }

  function zatvoriKosaricaModal() {
    kosaricaModal.classList.remove("otvoren");
  }

  function prikaziCheckout() {
    const brojKomada = Object.values(kosarica).reduce(function (zbroj, stavka) {
      return zbroj + stavka.kolicina;
    }, 0);

    if (brojKomada === 0) {
      poruka.innerText = "Košarica je prazna. Dodajte barem jedan proizvod.";
      poruka.className = "greska";
      return;
    }

    zatvoriKosaricaModal();
    checkoutModal.classList.add("otvoren");
    poruka.innerText = "";
    poruka.className = "";
  }

  function zatvoriCheckout() {
    checkoutModal.classList.remove("otvoren");
  }

  function potvrdiNarudzbu(e) {
    e.preventDefault();

    const ime = document.getElementById("ime").value;
    const prezime = document.getElementById("prezime").value;
    const adresa = document.getElementById("adresa").value;
    const grad = document.getElementById("grad").value;
    const nacinPlacanja = document.querySelector('input[name="placanje"]:checked');

    if (ime === "" || prezime === "" || adresa === "" || grad === "") {
      poruka.innerText = "Molimo popunite sva polja za dostavu.";
      poruka.className = "greska";
      return;
    }

    const brojKomada = Object.values(kosarica).reduce(function (zbroj, stavka) {
      return zbroj + stavka.kolicina;
    }, 0);

    if (brojKomada === 0) {
      poruka.innerText = "Košarica je prazna. Nije moguće završiti narudžbu.";
      poruka.className = "greska";
      return;
    }

    poruka.innerHTML =
      "Uspješna narudžba!<br>" +
      "Kupac: " + ime + " " + prezime + "<br>" +
      "Adresa: " + adresa + ", " + grad + "<br>" +
      "Način plaćanja: " + nacinPlacanja.value;
    poruka.className = "uspjeh";

    document.getElementById("checkout-form").reset();
    kosarica = {};
    iscrtajKosaricu();
    zatvoriCheckout();
    otvoriKosaricaModal();
  }

  document.getElementById("obrisi-sve").addEventListener("click", obrisiSve);
  document.getElementById("prikazi-checkout").addEventListener("click", prikaziCheckout);
  document.getElementById("checkout-form").addEventListener("submit", potvrdiNarudzbu);
  otvoriKosaricu.addEventListener("click", otvoriKosaricaModal);
  zatvoriKosaricu.addEventListener("click", zatvoriKosaricaModal);
  zatvoriModal.addEventListener("click", zatvoriCheckout);

  kosaricaModal.addEventListener("click", function (e) {
    if (e.target === kosaricaModal) {
      zatvoriKosaricaModal();
    }
  });

  checkoutModal.addEventListener("click", function (e) {
    if (e.target === checkoutModal) {
      zatvoriCheckout();
    }
  });

  prikaziProizvode();
  iscrtajKosaricu();
});
