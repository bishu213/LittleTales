// Authentication and main page functionality
document.addEventListener('DOMContentLoaded', function () {

    // DOM Elements
    const body = document.body;
    const mainContent = document.getElementById("mainContent");
    const dashboard = document.getElementById("dashboard");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const loginTab = document.getElementById("loginTab");
    const registerTab = document.getElementById("registerTab");
    const switchAuth = document.getElementById("switchAuth");
    const switchText = document.getElementById("switchText");
    const loginBtn = document.getElementById("loginBtn");
    const parentBtn = document.getElementById("parentBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    const authNavItem = document.getElementById("authNavItem");
    const storiesCarousel = document.getElementById("storiesCarousel");
    const readerModal = document.getElementById("readerModal");
    const childModal = document.getElementById("childModal");
    const addChildBtn = document.getElementById("addChildBtn");
    const childForm = document.getElementById("childForm");
    const childList = document.getElementById("childList");
    const recentActivity = document.getElementById("recentActivity");

    // Sample data for popular stories
  const popularStories = [
    {
      id: 1,
      title: "The Magic Forest",
      age: "5-7",
      rating: 4.8,
      type: "fantasy",
      image: "images/magical.png",
      content:
        "Once upon a time, in a magical forest filled with talking animals and sparkling trees, a young explorer named Lily discovered a hidden path. As she followed it, she met a wise old owl who gave her a special mission - to return the stolen colors to the rainbow! Along the way, Lily helped a squirrel find its lost acorns, convinced a grumpy bear to share honey with bees, and solved the riddle of the singing stones. In the end, she found the colors hidden in a crystal cave and restored the rainbow's brilliance. The forest celebrated with a grand party, and Lily learned that kindness and courage can solve even the biggest problems.",
    },
    {
      id: 2,
      title: "Robot Friends",
      age: "7-9",
      rating: 4.6,
      type: "scifi",
      image: "images/robot.png",
      content:
        "In the year 2145, 10-year-old Max built his first robot from spare parts - a little companion he named Bolt. To his surprise, Bolt came to life with a cheerful 'Beep-boop!' and amazing abilities. Together, they discovered that other household robots in their smart city were mysteriously malfunctioning. Following clues through neon-lit streets and high-tech parks, Max and Bolt uncovered a computer virus spread by an abandoned toy robot who just wanted friends. Using teamwork and clever programming, they fixed all the robots and created a robot club where no machine would ever feel lonely again. Max learned that technology works best when it brings people (and robots) together.",
    },
    {
      id: 3,
      title: "Underwater Mystery",
      age: "6-8",
      rating: 4.7,
      type: "adventure",
      image: "images/underwater.png",
      content:
        "When Mia's submarine-shaped sandcastle was washed away by a wave, she never expected it would return as a real mini-submarine! Curious, she climbed in and found herself transported to Coral Kingdom, an underwater world where fish wore hats and seahorses delivered mail. But something was wrong - the kingdom's precious Pearl of Peace had gone missing, and without it, the ocean currents were becoming dangerously strong. With her new friend Finn the flying fish, Mia searched sunken ships, interviewed an octopus detective, and finally discovered the pearl inside a giant clam who didn't realize what it had. After returning the pearl, Mia was named Honorary Guardian of the Ocean before her submarine turned back into sand. She woke up on the beach with seashells in her pocket and the sound of laughing waves in her ears.",
    },
    {
      id: 4,
      title: "The Kind Dragon",
      age: "4-6",
      rating: 5.0,
      type: "fantasy",
      image: "images/king.png",
      content:
        "Everyone in the village was afraid of the dragon on the mountain, but little Noah wasn't so sure. While picking berries one day, he found the dragon crying because it had burned its own birthday cake with its fiery sneezes. Noah helped bake a new cake (using his mom's fireproof recipe) and discovered the dragon, whose name was Puff, was actually very gentle. When the village baker got stuck in a tree, Puff flew to the rescue, and when winter came, Puff's warm breath melted the icy roads. The villagers threw Puff a thank-you party with extra-large cakes, and Noah gained both a best friend and an important lesson: never judge someone by their scales!",
    },
    {
      id: 5,
      title: "Space Adventure",
      age: "8-10",
      rating: 4.9,
      type: "scifi",
      image: "images/space.png",
      content:
        "During a school trip to the space museum, Jaden accidentally activated an ancient alien device that teleported him aboard a real spaceship! The ship's AI, named Nova, explained that Jaden had been chosen to represent Earth in the Galactic Friendship Games. As they zoomed past rainbow nebulae and through asteroid fields, Jaden competed in zero-gravity soccer, solved puzzles with tentacled mathematicians, and taught aliens how to high-five. When sabotage threatened to cancel the games, Jaden used his knowledge of teamwork from soccer to uncover the culprit - a lonely robot who just wanted attention. After fixing the problem together, Jaden won the Spirit of Cooperation award and was returned home just in time for dinner, with amazing stories that no one quite believed (except his little sister, who knew all along that space was awesome).",
    },
  ];

    // ======== POPULATE STORIES ========
    function loadPopularStories() {
        storiesCarousel.innerHTML = "";
        popularStories.forEach((story) => {
            const storyCard = document.createElement("div");
            storyCard.className = "story-card";
            storyCard.innerHTML = `
                <div class="story-image" style="background-image: url('${story.image}');"></div>
                <div class="story-info">
                    <h3>${story.title}</h3>
                    <div class="story-meta">
                        <span>Age ${story.age}</span>
                        <span>⭐ ${story.rating}</span>
                    </div>
                    <button class="read-btn" data-id="${story.id}">Read Now</button>
                </div>
            `;
            storiesCarousel.appendChild(storyCard);
        });
    }

    // ======== STORY READER ========
    let currentSpeech = null;

    document.addEventListener("click", function (e) {
        if (e.target.classList.contains("read-btn")) {
            const storyId = parseInt(e.target.getAttribute("data-id"));
            const story = popularStories.find((s) => s.id === storyId);
            if (story) {
                document.getElementById("readerTitle").textContent = story.title;
                document.getElementById("readerImage").style.backgroundImage = `url('${story.image}')`;
                document.getElementById("readerStory").innerHTML = `<p>${story.content}</p>`;
                readerModal.style.display = "flex";
                document.body.style.overflow = "hidden";

                if (currentUser) {
                    const activityItem = document.createElement("li");
                    activityItem.textContent = `Read "${story.title}"`;
                    recentActivity.insertBefore(activityItem, recentActivity.firstChild);
                }
            }
        }
    });

    // Read aloud
document.getElementById("readStoryAloud").addEventListener("click", function () {
    const storyText = document.getElementById("readerStory").textContent;

    if ("speechSynthesis" in window) {
        if (currentSpeech) window.speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(storyText);
        speech.rate = 0.9;
        speech.pitch = 1.1;
        currentSpeech = speech;

        // Disable scroll only while speaking
        document.body.style.overflow = "hidden";

        // Restore scroll when speech ends or errors
        speech.onend = function () {
            document.body.style.overflow = "";
            currentSpeech = null;
        };
        speech.onerror = function () {
            document.body.style.overflow = "";
            currentSpeech = null;
        };

        window.speechSynthesis.speak(speech);
    } else {
        alert("Text-to-speech is not supported in your browser");
    }
});

// Close reader modal and stop speech
document.getElementById("closeReader").addEventListener("click", () => {
    readerModal.style.display = "none";
    document.body.style.overflow = ""; // restore scroll
    window.speechSynthesis.cancel();
    currentSpeech = null;
});

document.getElementById("closeReaderBtn").addEventListener("click", () => {
    readerModal.style.display = "none";
    document.body.style.overflow = ""; // restore scroll
    window.speechSynthesis.cancel();
    currentSpeech = null;
});

    // ======== AUTH SECTION (Simplified + MongoDB Integration) ========
    let currentUser = null;

    function checkAuthStatus() {
        const token = localStorage.getItem('accessToken');

        if (token) {
            // Show logged-in state
            authNavItem.innerHTML = `
                <div class="user-nav">
                    <button class="logout-btn" id="logoutBtn">Logout</button>
                </div>
            `;
            document.getElementById("logoutBtn").addEventListener("click", logout);

            // Optional: fetch user info in background
            fetch('http://localhost:4000/api/auth/me', {
                headers: { Authorization: `Bearer ${token}` }
            })
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                if (data && data.user) currentUser = data.user;
            })
            .catch(() => {});
        } else {
            // Not logged in
            authNavItem.innerHTML = '<a href="Login.html" id="loginBtn">Login</a>';
        }
    }

    async function logout() {
        try {
            await fetch('http://localhost:4000/api/auth/logout', {
                method: 'POST',
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
            });
        } catch (e) {
            console.error('Logout error:', e);
        }

        localStorage.removeItem('accessToken');
        currentUser = null;
        alert('Logged out successfully!');
        window.location.reload();
    }

    // ======== NAVIGATION PROTECTION ========
    function initializeEventListeners() {
        const forParentsLink = document.getElementById('forParentsLink');
        if (forParentsLink) {
            forParentsLink.addEventListener('click', function (e) {
                e.preventDefault();
                const token = localStorage.getItem('accessToken');
                if (token) {
                    window.location.href = 'parent.html';
                } else {
                    alert('Please log in to access the parent dashboard');
                    window.location.href = 'Login.html';
                }
            });
        }

        const parentBtn = document.getElementById('parentBtn');
        if (parentBtn) {
            parentBtn.addEventListener('click', function () {
                const token = localStorage.getItem('accessToken');
                if (token) {
                    window.location.href = 'parent.html';
                } else {
                    alert('Please log in to access the parent dashboard');
                    window.location.href = 'Login.html';
                }
            });
        }

        const createStoryBtn = document.getElementById('createStoryBtn');
        if (createStoryBtn) {
            createStoryBtn.addEventListener('click', function (e) {
                const token = localStorage.getItem('accessToken');
                if (!token) {
                    e.preventDefault();
                    alert('Please log in to create stories');
                    window.location.href = 'Login.html';
                }
            });
        }
    }

    // ======== CHILDREN HANDLING ========
    let children = [];

    function loadChildren() {
        childList.innerHTML = "";
        children.forEach((child) => {
            const li = document.createElement("li");
            li.innerHTML = `
                <span>${child.name} (Age ${child.age})</span>
                <div class="child-actions"><button>Progress</button></div>
            `;
            childList.appendChild(li);
        });
    }

    addChildBtn.addEventListener("click", function () {
        childModal.style.display = "flex";
        document.body.style.overflow = "hidden";
    });

    document.getElementById("closeChildModal").addEventListener("click", function () {
        childModal.style.display = "none";
        document.body.style.overflow = "";
    });

    childForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const name = document.getElementById("childName").value;
        const age = document.getElementById("childAge").value;
        const interests = document.getElementById("childInterests").value;
        children.push({ name, age, interests });
        loadChildren();
        const activityItem = document.createElement("li");
        activityItem.textContent = `Added ${name} (Age ${age})`;
        recentActivity.insertBefore(activityItem, recentActivity.firstChild);
        childModal.style.display = "none";
        document.body.style.overflow = "";
        childForm.reset();
    });

    // ======== INIT ========
    loadPopularStories();
    loadChildren();
    checkAuthStatus();
    initializeEventListeners();
});


const hero = document.querySelector('.hero');

// List of background images
const heroImages = [
  'images/back0.png',
  'images/back1.png',
  'images/back2.png',
  'images/back3.png',
  'images/back4.png',
  'images/back5.png',
];

let index = 0;

function changeHeroBackground() {
  hero.style.backgroundImage = `url('${heroImages[index]}')`;
  index = (index + 1) % heroImages.length;
}

// Start the slideshow
setInterval(changeHeroBackground, 5000); // change every 5 seconds
changeHeroBackground(); // set initial image