const projects = [
    {
        id: "slime-slayer",
        title: "Slime Slayer",
        category: "Game Development",
        gif: "assets/slime-slayer-web.webp",
        description: "Slime Slayer is a simple 2D action platformer developed in Godot. Players take control of a knight defending themselves against an endless wave of hostile slimes on a single platform. The player can move left and right, jump, and swing their sword to defeat incoming enemies. The objective is to survive as long as possible while fighting off an ever-growing stream of slimes. ",
        technologies: ["Godot", "GDScript", "Tiled Map Editor", "Pixelorama"]
    },
    {
        id: "eink-display",
        title: "E-Ink ESL Display Updater",
        category: "Embedded Systems",
        gif: "assets/ESL_EINK_updater_walkthrough_web.webp",
        description: "This project is a Rasberry Pi Pico W microcontroller-based updater for a 2.9-inch E-Ink display used in electronic shelf labels (ESL). The updater allows users to easily update the content displayed on the E-Ink screen by connecting to a Wi-Fi network and sending new images or text to be displayed. The project demonstrates the use of microcontrollers, wireless communication, and E-Ink technology for low-power display applications.",
        technologies: ["Rasberry Pi Pico W",  "E-Ink Display", "Aruino IDE"]
    },
    {
        id: "nexus",
        title: "NEXUS Arduino Network Server",
        category: "Networking",
        gif: "assets/Locally-hosted-server_web.webp",
        description: "NEXUS is a network server built using Arduino that facilitates communication and data exchange between multiple devices in a local network. The server updates a LED on the Arduino Live as well as is able to recieve and display a message sent over the network.",
        technologies: ["Arduino Nano ESP32","Arduino IDE", "JSON", "HTTP"]
    },
    {
        id: "tiny-gpt",
        title: "TinyGPT",
        category: "Machine Learning",
        gif: "",
        description: "",
        technologies: []
    },
    {
        id: "expense-tracker",
        title: "SQLite Expense Tracker",
        category: "Database Application",
        gif: "",
        description: "",
        technologies: []
    },
    {
        id: "whats-the-move",
        title: "What's the Move?",
        category: "Web Development",
        gif: "",
        description: "",
        technologies: []
    }
];

const projectList = document.querySelector("#project-list");
const projectNav = document.querySelector("#project-nav");
const currentProject = document.querySelector("#current-project");
const progressBar = document.querySelector("#portfolio-progress");

let openCard = null;

// This function generates the HTML for the project details section based on the provided project object. 
// It checks if the project has a description and technologies, and constructs the appropriate HTML accordingly. 
// If no details are available, it returns a placeholder message.
function getProjectDetails(project) {
    const details = [];

    if (project.description) {
        details.push(`<p>${project.description}</p>`);
    }

    if (project.technologies.length) {
        details.push(`<p><strong>Technologies:</strong> ${project.technologies.join(", ")}</p>`);
    }

    return details.join("") || "<p>Details coming soon.</p>";
}

// This function generates and displays the list of projects on the webpage.
function showProjects() {
    if (!projectList) return;
    projectList.innerHTML = projects.map((project, index) => `
        <article class="project-card" id="${project.id}">
            <div class="project-heading">
                <div>
                    <span class="project-number">
                        ${String(index + 1).padStart(2, "0")} · ${project.category}
                    </span>
                    <h3>${project.title}</h3>
                </div>

                <button
                    class="project-toggle"
                    type="button"
                    aria-expanded="false"
                    aria-controls="${project.id}-details"
                >
                    Show details
                </button>
            </div>

            <div class="project-body">
                <section>
                    <p class="label">Demonstration</p>
                    <div class="demo-frame">
                        ${project.gif
                            ? `<img src="${project.gif}" alt="${project.title} demonstration" loading="lazy" decoding="async">`
                            : ""
                        }
                    </div>
                </section>

                <section
                    class="project-details"
                    id="${project.id}-details"
                    aria-hidden="true"
                >
                    <p class="label">Project details</p>
                    <div class="details">${getProjectDetails(project)}</div>
                </section>
            </div>
        </article>
    `).join("");
}

// This function sets the open or closed state of a project card. It updates the aria 
// attributes, button text, and CSS classes accordingly. The idea was grabbed from w3 schools
// and modified to fit the project.
function setCardOpen(card, isOpen) {
    const details = card.querySelector(".project-details");
    const toggle = card.querySelector(".project-toggle");

    details.setAttribute("aria-hidden", !isOpen);
    toggle.setAttribute("aria-expanded", isOpen);
    toggle.textContent = isOpen ? "Hide details" : "Show details";
    card.classList.toggle("is-open", isOpen);

    if (isOpen) {
        openCard = card;
    } else if (openCard === card) {
        openCard = null;
    }
}

// This function toggles the open or closed state of a project card. If another 
// card is already open, it closes that card before opening the new one.
function toggleCard(card) {
    const details = card.querySelector(".project-details");
    const shouldOpen = details.getAttribute("aria-hidden") === "true";

    if (openCard && openCard !== card) {
        setCardOpen(openCard, false);
    }

    setCardOpen(card, shouldOpen);
}

// This function adds click event listeners to the project cards. When a card is 
// clicked, it toggles the open or closed state of that card.
function addCardInteraction() {
    if (!projectList) return;

    projectList.addEventListener("click", (event) => {
        const card = event.target.closest(".project-card");

        if (card) {
            toggleCard(card);
        }
    });
}

// This function generates and displays the project navigation list on the webpage.
function showProjectNavigation() {
    if (!projectNav) return;

    projectNav.innerHTML = projects.map((project, index) => `
        <li>
            <span class="marker" aria-hidden="true"></span>
            <span class="project-name">
                ${String(index + 1).padStart(2, "0")} ${project.title}
            </span>
        </li>
    `).join("");
}

// This function updates the progress bar and the active project in the navigation based 
// on the user's scroll position. It calculates the progress as a percentage of how far 
// the user has scrolled through the list of projects and updates the progress bar and 
// navigation accordingly. Credit to https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect
// the update code for this.
function updateProgress() {
    if (!projects.length) return;

    const firstProject = document.getElementById(projects[0].id);
    const lastProject = document.getElementById(projects[projects.length - 1].id);

    if (!firstProject || !lastProject) return;

    const start = firstProject.getBoundingClientRect().top + window.scrollY;
    const end = lastProject.getBoundingClientRect().bottom + window.scrollY;
    const readingPosition = window.scrollY + window.innerHeight * 0.8;
    const atEnd = window.scrollY + window.innerHeight >= end - 2;
    const atPageBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

    let progress = (readingPosition - start) / (end - start);
    progress = Math.max(0, Math.min(1, progress));

    if (atEnd || atPageBottom) {
        progress = 1;
    }

    let activeIndex = 0;

    projects.forEach((project, index) => {
        const section = document.getElementById(project.id);

        if (section.getBoundingClientRect().top <= window.innerHeight * 0.5) {
            activeIndex = index;
        }
    });

    if (atEnd || atPageBottom) {
        activeIndex = projects.length - 1;
    }

    progress = Math.max(
        progress,
        activeIndex / Math.max(1, projects.length - 1)
    );

    document.documentElement.style.setProperty("--progress", progress);
    progressBar?.setAttribute("aria-valuenow", Math.round(progress * 100));

    projectNav?.querySelectorAll("li").forEach((item, index) => {
        item.classList.toggle("active", index === activeIndex);
        item.classList.toggle("complete", index < activeIndex);

        if (index === activeIndex) {
            item.setAttribute("aria-current", "step");
        } else {
            item.removeAttribute("aria-current");
        }
    });

    if (currentProject) {
        const number = String(activeIndex + 1).padStart(2, "0");
        currentProject.textContent = `${number} / ${String(projects.length).padStart(2, "0")} - ${projects[activeIndex].title}`;
    }
}

showProjects();
showProjectNavigation();
addCardInteraction();
updateProgress();

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
