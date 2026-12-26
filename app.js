"use strict";

const currentYear = document.querySelector("#current-year");
if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
    menuButton.querySelector(".menu-glyph").textContent = isOpen ? "+" : "−";
  });

  navigation.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || !event.target.closest("a")) {
      return;
    }

    menuButton.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
    menuButton.querySelector(".menu-glyph").textContent = "+";
  });
}

const intensitySlider = document.querySelector("#signal-intensity");
const signalPath = document.querySelector("#hero-wave");
const signalValue = document.querySelector("#signal-value");

function updateSignal(intensity) {
  if (!signalPath || !signalValue) {
    return;
  }

  const amplitude = 5 + intensity * 0.29;
  const points = [];

  for (let index = 0; index <= 52; index += 1) {
    const x = (520 / 52) * index;
    const y = 75 + Math.sin(index * 0.48) * amplitude + Math.sin(index * 0.16) * amplitude * 0.26;
    points.push(`${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }

  signalPath.setAttribute("d", points.join(" "));
  signalValue.textContent = String(intensity);
}

if (intensitySlider) {
  intensitySlider.addEventListener("input", () => updateSignal(Number(intensitySlider.value)));
  updateSignal(Number(intensitySlider.value));
}

const farmState = {
  temperature: 24.6,
  humidity: 58,
  soil: 42,
  automatic: true,
  pumpOn: false
};

const farmElements = {
  temperature: document.querySelector("#farm-temp"),
  humidity: document.querySelector("#farm-humidity"),
  soil: document.querySelector("#farm-soil"),
  soilNote: document.querySelector("#farm-soil-note"),
  modeLabel: document.querySelector("#farm-mode-label"),
  pumpState: document.querySelector("#farm-pump-state"),
  message: document.querySelector("#farm-message"),
  time: document.querySelector("#farm-time"),
  modeButton: document.querySelector("#farm-mode"),
  pumpButton: document.querySelector("#farm-pump"),
  stepButton: document.querySelector("#farm-step")
};

function renderFarm() {
  if (!farmElements.temperature) {
    return;
  }

  farmElements.temperature.textContent = farmState.temperature.toFixed(1);
  farmElements.humidity.textContent = String(farmState.humidity);
  farmElements.soil.textContent = farmState.soil.toFixed(0);
  farmElements.soilNote.textContent = farmState.soil < 35 ? "NEEDS WATER" : "IN RANGE";
  farmElements.modeLabel.textContent = farmState.automatic ? "AUTO MODE" : "MANUAL MODE";
  farmElements.pumpState.textContent = farmState.pumpOn ? "Pump running (simulated)" : "Pump idle";
  farmElements.modeButton.textContent = farmState.automatic ? "Switch to manual" : "Switch to auto";
  farmElements.pumpButton.disabled = farmState.automatic;
  farmElements.pumpButton.textContent = farmState.pumpOn ? "Stop simulated pump" : "Start simulated pump";
}

if (farmElements.stepButton) {
  farmElements.stepButton.addEventListener("click", () => {
    farmState.temperature = Math.min(34, Math.max(17, farmState.temperature + (Math.random() - 0.48) * 1.2));
    farmState.humidity = Math.min(82, Math.max(29, farmState.humidity + Math.round((Math.random() - 0.5) * 6)));
    farmState.soil = Math.min(80, Math.max(15, farmState.soil + (farmState.pumpOn ? 4 : -1.4) + (Math.random() - 0.5) * 2));

    if (farmState.automatic) {
      farmState.pumpOn = farmState.soil < 35;
    }

    farmElements.time.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    farmElements.message.textContent = "New sample generated locally. No device or pump was contacted.";
    renderFarm();
  });

  farmElements.modeButton.addEventListener("click", () => {
    farmState.automatic = !farmState.automatic;
    if (farmState.automatic) {
      farmState.pumpOn = farmState.soil < 35;
      farmElements.message.textContent = "Auto simulation enabled. Pump state follows the sample soil reading.";
    } else {
      farmElements.message.textContent = "Manual simulation enabled. The pump control still affects no physical device.";
    }
    renderFarm();
  });

  farmElements.pumpButton.addEventListener("click", () => {
    if (farmState.automatic) {
      return;
    }

    farmState.pumpOn = !farmState.pumpOn;
    farmElements.message.textContent = farmState.pumpOn
      ? "Simulated pump started. No hardware command was sent."
      : "Simulated pump stopped.";
    renderFarm();
  });

  renderFarm();
}

const trackerForm = document.querySelector("#tracker-form");
const trackerList = document.querySelector("#tracker-list");
const trackerMessage = document.querySelector("#tracker-message");
const trackerReset = document.querySelector("#tracker-reset");
const trackerStorageKey = "aziz-portfolio-pfe-tracker-v1";
const sampleApplications = [
  { id: "sample-1", company: "Example Systems", role: "Full-stack PFE prototype", status: "To explore" },
  { id: "sample-2", company: "Sample Robotics", role: "IoT telemetry demo", status: "Applied" },
  { id: "sample-3", company: "Demo Analytics", role: "Data visualization project", status: "Interview" }
];
let applications = sampleApplications.map((application) => ({ ...application }));
let activeFilter = "All";

function loadApplications() {
  try {
    const stored = localStorage.getItem(trackerStorageKey);
    if (stored === null) {
      return;
    }

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      throw new TypeError("Saved tracker data is not a list.");
    }
    applications = parsed;
    trackerMessage.textContent = "Your entries are stored only in this browser.";
  } catch (error) {
    console.error("Could not load the saved PFE tracker data.", error);
    trackerMessage.textContent = "Could not read saved data. You can still use this demo until you leave the page.";
  }
}

function saveApplications() {
  try {
    localStorage.setItem(trackerStorageKey, JSON.stringify(applications));
    trackerMessage.textContent = "Saved in this browser only. No account or server is used.";
    return true;
  } catch (error) {
    console.error("Could not save the PFE tracker data.", error);
    trackerMessage.textContent = "Browser storage is unavailable; changes may not persist after you leave.";
    return false;
  }
}

function createTrackerItem(application) {
  const item = document.createElement("article");
  item.className = "tracker-item";

  const details = document.createElement("div");
  const title = document.createElement("h3");
  title.textContent = application.company;
  const description = document.createElement("p");
  description.textContent = application.role;
  details.append(title, description);

  const status = document.createElement("select");
  status.setAttribute("aria-label", `Status for ${application.company}`);
  status.dataset.applicationStatus = application.id;
  ["To explore", "Applied", "Interview", "Offer"].forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    option.selected = value === application.status;
    status.append(option);
  });

  const remove = document.createElement("button");
  remove.className = "remove-application";
  remove.type = "button";
  remove.dataset.removeApplication = application.id;
  remove.setAttribute("aria-label", `Remove ${application.company}`);
  remove.textContent = "×";

  item.append(details, status, remove);
  return item;
}

function renderApplications() {
  if (!trackerList) {
    return;
  }

  trackerList.replaceChildren();
  const visibleApplications = activeFilter === "All"
    ? applications
    : applications.filter((application) => application.status === activeFilter);

  if (visibleApplications.length === 0) {
    const empty = document.createElement("p");
    empty.className = "tracker-empty";
    empty.textContent = "Nothing in this stage yet. Add an opportunity above.";
    trackerList.append(empty);
    return;
  }

  visibleApplications.forEach((application) => trackerList.append(createTrackerItem(application)));
}

if (trackerForm && trackerList && trackerMessage && trackerReset) {
  loadApplications();
  renderApplications();

  trackerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(trackerForm);
    const company = String(formData.get("company") || "").trim();
    const role = String(formData.get("role") || "").trim();
    const status = String(formData.get("status") || "To explore");

    if (!company || !role) {
      trackerMessage.textContent = "Enter both a company and a role or topic.";
      return;
    }

    applications.unshift({ id: `app-${Date.now()}`, company, role, status });
    trackerForm.reset();
    saveApplications();
    renderApplications();
  });

  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((filterButton) => {
        filterButton.classList.toggle("is-active", filterButton === button);
      });
      renderApplications();
    });
  });

  trackerList.addEventListener("change", (event) => {
    if (!(event.target instanceof HTMLSelectElement) || !event.target.dataset.applicationStatus) {
      return;
    }

    const application = applications.find((item) => item.id === event.target.dataset.applicationStatus);
    if (!application) {
      return;
    }
    application.status = event.target.value;
    saveApplications();
    renderApplications();
  });

  trackerList.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const removeButton = event.target.closest("[data-remove-application]");
    if (!removeButton) {
      return;
    }

    applications = applications.filter((item) => item.id !== removeButton.dataset.removeApplication);
    saveApplications();
    renderApplications();
  });

  trackerReset.addEventListener("click", () => {
    if (!window.confirm("Replace your local entries with the fictional sample opportunities?")) {
      return;
    }
    applications = sampleApplications.map((application) => ({ ...application }));
    saveApplications();
    renderApplications();
  });
}

const energyCanvas = document.querySelector("#energy-chart");
const energyTarget = document.querySelector("#energy-target");

function drawEnergyChart(canvas, values) {
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) {
    return;
  }

  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  const context = canvas.getContext("2d");
  if (!context) {
    return;
  }

  context.scale(pixelRatio, pixelRatio);
  const width = bounds.width;
  const height = bounds.height;
  const left = 34;
  const top = 13;
  const bottom = height - 27;
  const chartHeight = bottom - top;
  const maxValue = Math.ceil(Math.max(...values) / 5) * 5;
  const labels = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

  context.clearRect(0, 0, width, height);
  context.font = "9px Consolas, monospace";
  context.textBaseline = "middle";
  context.strokeStyle = "#dedfd8";
  context.fillStyle = "#758078";
  context.lineWidth = 1;

  for (let index = 0; index <= 4; index += 1) {
    const y = top + (chartHeight / 4) * index;
    const value = maxValue - (maxValue / 4) * index;
    context.beginPath();
    context.moveTo(left, y);
    context.lineTo(width - 8, y);
    context.stroke();
    context.textAlign = "right";
    context.fillText(value.toFixed(0), left - 8, y);
  }

  const slot = (width - left - 8) / values.length;
  const barWidth = Math.min(34, slot * 0.48);
  values.forEach((value, index) => {
    const barHeight = (value / maxValue) * chartHeight;
    const x = left + slot * index + (slot - barWidth) / 2;
    const y = bottom - barHeight;
    context.fillStyle = index === 3 ? "#d6754e" : "#4a59cb";
    context.fillRect(x, y, barWidth, barHeight);
    context.fillStyle = "#68726d";
    context.textAlign = "center";
    context.fillText(labels[index], x + barWidth / 2, height - 10);
  });
}

function updateEnergyDemo() {
  if (!energyTarget || !energyCanvas) {
    return;
  }

  const values = [8.4, 10.2, 7.6, 12.1, 9.2, 6.8, 8.7];
  const total = values.reduce((sum, value) => sum + value, 0);
  const target = Number(energyTarget.value);
  const saved = total * target / 100;
  document.querySelector("#energy-total").textContent = total.toFixed(1);
  document.querySelector("#energy-average").textContent = (total / values.length).toFixed(1);
  document.querySelector("#energy-target-label").textContent = `${target}%`;
  document.querySelector("#energy-saved").textContent = saved.toFixed(1);
  document.querySelector("#energy-chart-summary").textContent =
    `Synthetic daily usage, Monday through Sunday: ${values.map((value, index) => `${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][index]} ${value.toFixed(1)} kilowatt-hours`).join("; ")}.`;
  drawEnergyChart(energyCanvas, values);
}

if (energyTarget && energyCanvas) {
  energyTarget.addEventListener("input", updateEnergyDemo);
  window.addEventListener("resize", updateEnergyDemo);
  updateEnergyDemo();
}
