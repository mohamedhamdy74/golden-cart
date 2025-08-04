// search icon handle
let searchIcon = document.querySelector("nav .search i");
let searchToggle = true;
searchIcon.addEventListener("click", () => {
  let srchInp = document.querySelector("nav .search input");
  if (searchToggle) {
    srchInp.style.display = "flex";
    searchToggle = false;
  } else {
    srchInp.style.display = "none";
    searchToggle = true;
  }
});
// slider
let imgs = [ "imgs/2.jpg", "imgs/3.jpg", "imgs/4.jpg"];
let imgHeroSection = document.querySelector(".hero-section img");
let counter = 0;
setInterval(() => {
  imgHeroSection.src = imgs[counter];
  counter++;
  if (counter >= imgs.length) {
    counter = 0;
  }
}, 5000);
// get categories from api and show it
let catgsApi = new XMLHttpRequest();
catgsApi.open("GET", "https://fakestoreapi.com/products/categories");
catgsApi.send();
catgsApi.onreadystatechange = () => {
  if (catgsApi.readyState === 4 && catgsApi.status === 200) {
    let catgs = JSON.parse(catgsApi.responseText);
    let dropDownList = document.querySelector("nav ul li:nth-child(2) ul");
    let filterBtns = document.querySelectorAll(".filter-btn");
    Array.from(catgs).forEach((catg, i) => {
      let li = document.createElement("li");
      let a = document.createElement("a");
      a.dataset.filter = catg;
      a.textContent = catg;
      a.href = "#products-grid";
      a.classList.add("filter-catg");
      li.appendChild(a);
      dropDownList.appendChild(li);
      filterBtns[i + 1].textContent = catg;
      filterBtns[i + 1].dataset.filter = catg;
    });
  }
};
// get products from api and show it

let filterBtns = document.querySelectorAll(".filter-buttons .filter-btn");
let productsGrid = document.querySelector(".products-grid");
let cartSvg = document.querySelector(".cart-icon-container svg");
let cartIconContainer = document.querySelector(" .cart-icon-container");
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let productsApi = new XMLHttpRequest();
productsApi.open("GET", "https://fakestoreapi.com/products");
productsApi.send();
productsApi.onreadystatechange = () => {
  if (productsApi.readyState === 4 && productsApi.status === 200) {
    let products = JSON.parse(productsApi.responseText);
    products.forEach((product) => {
      viewProduct(product);
    });
    // filter btns
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((btn) => {
          btn.classList.remove("active");
        });
        productsGrid.textContent = "";
        products.forEach((product) => {
          if (btn.dataset.filter === "all") {
            btn.classList.add("active");
            viewProduct(product);
          } else if (product.category === btn.dataset.filter) {
            btn.classList.add("active");
            viewProduct(product);
          }
        });
      });
    });
    // filter catgs
    let ctgsToggle = true;
    let ctgList = document.querySelector(".ctg-list");
    ctgList.addEventListener("click", () => {
      let ctgsUl = document.querySelector("nav ul li:nth-child(2) ul");
      if (ctgsToggle) {
        ctgsUl.style.display = "flex";
        ctgsToggle = false;
      } else {
        ctgsUl.style.display = "none";
        ctgsToggle = true;
      }
      let filterCatgs = document.querySelectorAll(".filter-catg");
      filterCatgs.forEach((ctg) => {
        ctg.addEventListener("click", () => {
          console.log(ctg.dataset.filter);
          filterBtns.forEach((btn) => {
            btn.classList.remove("active");
            if (btn.dataset.filter === ctg.dataset.filter) {
              btn.classList.add("active");
            }
          });
          productsGrid.textContent = "";
          products.forEach((product) => {
            if (product.category == ctg.dataset.filter) {
              viewProduct(product);
            }
          });
        });
      });
    });
    // handle input search
    let inputSearch = document.querySelector("input[type=search]");
    inputSearch.addEventListener("input", () => {
      productsGrid.textContent = "";
      products.forEach((p) => {
        if (
          p.title
            .toLowerCase()
            .replace(/\s+/g, "")
            .includes(inputSearch.value.toLowerCase().replace(/\s+/g, ""))
        ) {
          viewProduct(p);
          document
            .querySelector("#products-grid")
            .scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }
};
function viewProduct(product) {
  let productDiv = document.createElement("div");
  productDiv.classList.add("product-card");
  let productImg = document.createElement("img");
  productImg.src = product.image;
  let productTitle = document.createElement("h3");
  productTitle.classList.add("product-title");
  productTitle.textContent = product.title;
  let productDesc = document.createElement("p");
  productDesc.classList.add("product-desc");
  productDesc.textContent = product.description;
  //start rating
  let productRating = createStarRating(product.rating.rate);
  let count = document.createElement("span");
  count.textContent = "(" + product.rating.count + ")";
  productRating.appendChild(count);
  //end rating
  let priceStock = document.createElement("div");
  priceStock.classList.add("price-stock");
  let price = document.createElement("span");
  price.classList.add("price");
  price.textContent = product.price + "$";
  priceStock.appendChild(price);
  let addToCart = document.createElement("button");
  addToCart.classList.add("add-to-cart");
  addToCart.textContent = "Add to cart";
  productDiv.append(
    productImg,
    productTitle,
    productDesc,
    productRating,
    priceStock,
    addToCart
  );
  productsGrid.appendChild(productDiv);
  addToCart.addEventListener("click", () => {
    cartSvg.classList.add("notify");
    setTimeout(() => {
      cartSvg.classList.remove("notify");
    }, 1000);
    let existingProductIndex = cart.findIndex(
      (item) => item.product.id === product.id
    );
    if (existingProductIndex !== -1) {
      if (cart[existingProductIndex].q < 10) {
        cart[existingProductIndex].q += 1;
      } else {
        alert("No more quantity");
      }
    } else {
      cart.push({ product, q: 1 });
    }
    setUpdatedProductInCart();
    updatePadgeNumber();
    getUpdatedCartFromLocalStorage();
  });
}

// update padge number
let notifySpan = document.createElement("span");
cartIconContainer.appendChild(notifySpan);
function updatePadgeNumber() {
  let totalCount = 0;
  cart.forEach((item) => {
    totalCount += item.q;
  });

  if (totalCount > 0) {
    notifySpan.style.display = "block";
    notifySpan.textContent = totalCount;
  } else {
    notifySpan.style.display = "none";
  }
}
updatePadgeNumber();

//view products in cart
let cartCont = document.querySelector("aside.cart-container .cart-body");
function viewProductsInCart(item) {
  let cartItem = document.createElement("div");
  cartItem.classList.add("cart-item");
  let itemInfo = document.createElement("div");
  itemInfo.classList.add("item-info");
  let img = document.createElement("img");
  img.src = item.product.image;
  let itemText = document.createElement("div");
  itemText.classList.add("item-text");
  let title = document.createElement("h4");
  title.textContent = item.product.title;
  let quantity = document.createElement("span");
  quantity.textContent = "Qty: " + item.q;
  let btnsCont = document.createElement("div");
  btnsCont.classList.add("btns");
  let incBtn = document.createElement("button");
  incBtn.classList.add("increase");
  incBtn.textContent = "+";
  let decBtn = document.createElement("button");
  decBtn.classList.add("decrease");
  decBtn.textContent = "-";
  btnsCont.append(incBtn, decBtn);
  itemText.append(title, quantity, btnsCont);
  itemInfo.append(img, itemText);
  let itemPrice = document.createElement("div");
  itemPrice.classList.add("item-price");
  itemPrice.textContent = item.product.price + "$";
  cartItem.append(itemInfo, itemPrice);
  cartCont.appendChild(cartItem);
  incBtn.addEventListener("click", () => {
    if (item.q < 10) {
      item.q += 1;
    } else {
      alert("No more quantity");
    }
    setUpdatedProductInCart();
    getUpdatedCartFromLocalStorage();
    updatePadgeNumber();
  });
  decBtn.addEventListener("click", () => {
    let index = cart.findIndex((i) => i === item);
    item.q -= 1;
    if (item.q === 0) {
      cart.splice(index, 1);
    }
    setUpdatedProductInCart();
    getUpdatedCartFromLocalStorage();
    updatePadgeNumber();
  });
}
// set updated cart to local storage
function setUpdatedProductInCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}
// get updated cart from local storage
function getUpdatedCartFromLocalStorage() {
  let priceSpan = document.querySelector(".cart-total span:nth-child(2)");
  let price = 0;
  cartCont.textContent = "";
  cart.forEach((item) => {
    viewProductsInCart(item);
    price += item.product.price * item.q;
  });
  priceSpan.textContent = price + " $";
}
getUpdatedCartFromLocalStorage();
//  handle hide and show cart
let xCart = document.querySelector(".cart-container .header span");
let asideCart = document.querySelector("aside");
xCart.addEventListener("click", () => {
  asideCart.classList.add("hidden");
});
cartSvg.addEventListener("click", () => {
  asideCart.classList.remove("hidden");
});
// handle stars 
function createStarRating(rate) {
  const ratingContainer = document.createElement("div");
  ratingContainer.classList.add("rating");

  const fullStars = Math.floor(rate);
  const hasHalfStar = rate - fullStars >= 0.25 && rate - fullStars < 0.75;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  for (let i = 0; i < fullStars; i++) {
    const star = document.createElement("i");
    star.className = "fas fa-star"; 
    ratingContainer.appendChild(star);
  }

  if (hasHalfStar) {
    const halfStar = document.createElement("i");
    halfStar.className = "fas fa-star-half-alt"; 
    ratingContainer.appendChild(halfStar);
  }

  for (let i = 0; i < emptyStars; i++) {
    const star = document.createElement("i");
    star.className = "far fa-star"; 
    ratingContainer.appendChild(star);
  }

  return ratingContainer;
}
