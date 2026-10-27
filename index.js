const hbIcon = document.getElementById("hamburger-icon");
const linksContainer = document.getElementById("links-container");
const xIcon = document.getElementById("x-icon");
const pageLinks = document.querySelectorAll(".link");

let page = window.location.pathname.split("/").pop().replace(".html", "");
if (page === "") page = "index";

if (page === "index") {
    
}