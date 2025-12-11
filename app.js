const form = document.getElementById("multiForm");
const steps = [...document.querySelectorAll("fieldset")];
let current = 0;

const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const submitBtn = document.getElementById("submitBtn");
const progressFill = document.getElementById("progressFill");
const summaryList = document.getElementById("summaryList");
const saveMsg = document.getElementById("saveMsg");

const STORAGE_KEY = "multi-step-form-data";

/* --------- STEP NAVIGATION ---------- */
function showStep(i) {
  steps.forEach(step => step.classList.remove("active"));
  steps[i].classList.add("active");

  prevBtn.style.display = i === 0 ? "none" : "inline-block";
  nextBtn.style.display = i === steps.length - 1 ? "none" : "inline-block";
  submitBtn.style.display = i === steps.length - 1 ? "inline-block" : "none";

  progressFill.style.width = (i / (steps.length - 1)) * 100 + "%";

  if (i === steps.length - 1) fillSummary();
}

/* --------- VALIDATION ---------- */
function validateStep(i) {
  const req = steps[i].querySelectorAll("[required]");
  const err = steps[i].querySelector(".valid-error");

  for (let input of req) {
    if (!input.value.trim()) {
      err.textContent = "Please fill all required fields.";
      return false;
    }
    if (input.type === "email" && !/^[^@]+@[^@]+\.[^@]+$/.test(input.value)) {
      err.textContent = "Enter a valid email.";
      return false;
    }
  }

  err.textContent = "";
  return true;
}

/* --------- REVIEW SUMMARY ---------- */
function fillSummary() {
  const data = new FormData(form);
  summaryList.innerHTML = "";

  for (let [key, value] of data.entries()) {
    const dt = document.createElement("dt");
    dt.textContent = key;

    const dd = document.createElement("dd");
    dd.textContent = value || "-";

    summaryList.appendChild(dt);
    summaryList.appendChild(dd);
  }
}

/* --------- AUTOSAVE ---------- */
form.addEventListener("input", () => {
  const data = Object.fromEntries(new FormData(form).entries());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  saveMsg.textContent = "Saving...";
  setTimeout(() => (saveMsg.textContent = "Autosaved"), 400);
});

function loadSaved() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;

  const values = JSON.parse(saved);
  for (let key in values) {
    if (form.elements[key]) {
      form.elements[key].value = values[key];
    }
  }
}

/* --------- BUTTON EVENTS ---------- */
nextBtn.onclick = () => {
  if (!validateStep(current)) return;
  current++;
  showStep(current);
};

prevBtn.onclick = () => {
  current--;
  showStep(current);
};

/* --------- SUBMIT ---------- */
form.addEventListener("submit", e => {
  e.preventDefault();
  if (!validateStep(current)) return;

  alert("Form submitted successfully!");
  localStorage.removeItem(STORAGE_KEY);
});

/* --------- INITIALIZE ---------- */
loadSaved();
showStep(0);
