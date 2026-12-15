const subApps = [
    { id: 1, name: "Zynfo", img: "Zynfo.png" },
    { id: 2, name: "KhelVerse", img: "KhelVerse.png" },
    { id: 3, name: "KathaaFlix", img: "KathaaFlix.png" },
    { id: 4, name: "GrowMind", img: "GrowMind.png" },
    { id: 5, name: "CareerKanasu", img: "CareerKanasu.png" },
    { id: 6, name: "LitVibe", img: "LitVibe.png" },
    { id: 7, name: "TimeLess Bulletin", img: "TimeLess Bulletin.png" },
    { id: 8, name: "ImgTransa", img: "Img Transa.png" },
    { id: 9, name: "RouteRadar", img: "RouteRadar.png" }
];

const worldData = {
    "India": {
        states: {
            "Karnataka": {
                districts: ["Bengaluru", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi"],
                languages: ["ಕನ್ನಡ (Kannada)", "English", "हिन्दी (Hindi)"]
            },
            "Maharashtra": {
                districts: ["Mumbai", "Pune", "Nagpur"],
                languages: ["मराठी (Marathi)", "हिन्दी (Hindi)", "English"]
            }
        }
    },
    "United States": {
        states: {
            "California": { districts: ["Los Angeles", "San Francisco"], languages: ["English", "Español"] }
        }
    }
};

let currentSlide = 0;
let selectedLanguage = "ಕನ್ನಡ (Kannada)";

window.onload = () => {
    renderSlider();
    if (localStorage.getItem("qubix_setup_done") === "true") {
        selectedLanguage = localStorage.getItem("qubix_lang") || "ಕನ್ನಡ (Kannada)";
        switchScreen("home-screen");
    }
};

function switchScreen(screenId) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    document.getElementById(screenId).classList.add("active");
}

function sendOTP() {
    const contact = document.getElementById("user-contact").value;
    if (!contact) return alert("ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಅಥವಾ Email ಹಾಕಿ!");
    alert(contact + " ಗೆ OTP ಕಳುಹಿಸಲಾಗಿದೆ.");
}

function forgotPass() {
    alert("ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸುವ ಲಿಂಕ್ ಕಳುಹಿಸಲಾಗಿದೆ.");
}

function completeAuth() {
    const contact = document.getElementById("user-contact").value;
    const pass = document.getElementById("user-pass").value;
    if (!contact || !pass) return alert("ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ!");

    if (!localStorage.getItem("qubix_setup_done")) {
        switchScreen("location-screen");
        init3DGlobe();
    } else {
        switchScreen("home-screen");
    }
}

function init3DGlobe() {
    const globe = Globe()(document.getElementById('globeViz'))
        .globeImageUrl('https://unpkg.com')
        .backgroundColor('rgba(0,0,0,0)')
        .width(280).height(280);
    globe.controls().autoRotate = true;
    globe.controls().autoRotateSpeed = 2.5;

    document.getElementById('globeViz').addEventListener('click', () => {
        document.getElementById('hand-pointer').style.display = 'none';
        document.getElementById('selectors-box').classList.remove('hidden');
        populateCountries();
    });
}

function populateCountries() {
    const c = document.getElementById("country-select");
    c.innerHTML = '<option value="">ದೇಶ ಆಯ್ಕೆಮಾಡಿ</option>';
    Object.keys(worldData).forEach(k => c.innerHTML += `<option value="${k}">${k}</option>`);
}

function loadStates() {
    const c = document.getElementById("country-select").value;
    const s = document.getElementById("state-select");
    s.innerHTML = '<option value="">ರಾಜ್ಯ ಆಯ್ಕೆಮಾಡಿ</option>';
    s.disabled = !c;
    if (c) Object.keys(worldData[c].states).forEach(k => s.innerHTML += `<option value="${k}">${k}</option>`);
}

function loadDistricts() {
    const c = document.getElementById("country-select").value;
    const s = document.getElementById("state-select").value;
    const d = document.getElementById("district-select");
    d.innerHTML = '<option value="">ಜಿಲ್ಲೆ ಆಯ್ಕೆಮಾಡಿ</option>';
    d.disabled = !s;
    if (s) worldData[c].states[s].districts.forEach(k => d.innerHTML += `<option value="${k}">${k}</option>`);
}

function loadLanguages() {
    const c = document.getElementById("country-select").value;
    const s = document.getElementById("state-select").value;
    const l = document.getElementById("lang-select");
    l.innerHTML = '<option value="">ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ</option>';
    l.disabled = false;
    worldData[c].states[s].languages.forEach(k => l.innerHTML += `<option value="${k}">${k}</option>`);
}

function enableStartBtn() {
    const l = document.getElementById("lang-select").value;
    if (l) {
        selectedLanguage = l;
        document.getElementById("start-video-btn").disabled = false;
    }
}

function playIntroVideo() {
    localStorage.setItem("qubix_setup_done", "true");
    localStorage.setItem("qubix_lang", selectedLanguage);
    switchScreen("video-screen");
    document.getElementById("video-lang-label").innerText = "ಭಾಷೆ: " + selectedLanguage;

    const video = document.getElementById("intro-video");
    const source = document.getElementById("video-source");
    if (selectedLanguage.includes("Kannada")) source.src = "intro_kn.mp4";
    else if (selectedLanguage.includes("Hindi")) source.src = "intro_hi.mp4";
    else source.src = "intro_en.mp4";

    video.load();
    video.play().catch(() => {});
    video.onended = () => goToHome();
}

function goToHome() {
    document.getElementById("intro-video").pause();
    switchScreen("home-screen");
}

function renderSlider() {
    const track = document.getElementById("app-slider");
    track.innerHTML = "";
    subApps.forEach((app, index) => {
        track.innerHTML += `
            <div class="app-slide">
                <img src="${app.img}" alt="${app.name}" class="sub-app-logo" 
                     onclick="openSubApp('${app.name}')">
                
                <div class="right-action-bar">
                    <div class="stars-column" id="stars-${index}">
                        <i class="fas fa-star star-btn star-5" onclick="rateApp(${index}, 5)"></i>
                        <i class="fas fa-star star-btn star-4" onclick="rateApp(${index}, 4)"></i>
                        <i class="fas fa-star star-btn star-3" onclick="rateApp(${index}, 3)"></i>
                        <i class="fas fa-star star-btn star-2" onclick="rateApp(${index}, 2)"></i>
                        <i class="fas fa-star star-btn star-1" onclick="rateApp(${index}, 1)"></i>
                    </div>
                    <i class="fas fa-heart action-icon-btn" id="like-${index}" onclick="toggleLike(${index})"></i>
                    <i class="fas fa-share-alt action-icon-btn" onclick="shareApp('${app.name}')"></i>
                </div>
            </div>
        `;
    });
}

function rateApp(appIndex, rating) {
    const container = document.getElementById(`stars-${appIndex}`);
    const stars = container.querySelectorAll('.star-btn');
    stars.forEach((star, idx) => {
        const starValue = 5 - idx;
        if (starValue <= rating) star.classList.add('active');
        else star.classList.remove('active');
    });
}

function toggleLike(appIndex) {
    document.getElementById(`like-${appIndex}`).classList.toggle('liked');
}

function shareApp(appName) {
    if (navigator.share) {
        navigator.share({ title: appName, text: `QubixOne ನಲ್ಲಿ ${appName} ಬಳಸಿ ನೋಡಿ!`, url: window.location.href });
    } else {
        alert(`${appName} ಲಿಂಕ್ ಕಾಪಿ ಆಗಿದೆ!`);
    }
}

function updateSlider() {
    document.getElementById("app-slider").style.transform = `translateX(-${currentSlide * 100}%)`;
}

function nextSlide() { if (currentSlide < subApps.length - 1) { currentSlide++; updateSlider(); } }
function prevSlide() { if (currentSlide > 0) { currentSlide--; updateSlider(); } }
function goHomeSlide() { currentSlide = 0; updateSlider(); }

let touchStartX = 0;
document.addEventListener('touchstart', e => touchStartX = e.changedTouches[0].screenX);
document.addEventListener('touchend', e => {
    let diff = touchStartX - e.changedTouches[0].screenX;
    if (diff > 50) nextSlide();
    if (diff < -50) prevSlide();
});

document.addEventListener('keydown', e => {
    if (e.key === "ArrowRight") nextSlide();
    if (e.key === "ArrowLeft") prevSlide();
});

function openSubApp(name) { alert(name + " ತೆರೆಯುತ್ತಿದೆ..."); }
function toggleMenu() { alert("QubixOne ಮೆನು"); }
function showNotifications() { alert("ಯಾವುದೇ ಹೊಸ ನೋಟಿಫಿಕೇಶನ್ ಇಲ್ಲ."); }
