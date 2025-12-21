/* global mixitup, Swiper, AOS */
//======FLOATING NAVIGATION======//
const floatingNav = document.querySelectorAll('.floating__nav a');
const removeActiveClass = () => {
    floatingNav.forEach(nav => {
        nav.classList.remove('active');
    })
}
floatingNav.forEach(nav => {
    nav.addEventListener('click', (e) => {
        const targetId = nav.getAttribute('href');
        if (targetId && targetId.startsWith('#')) {
            e.preventDefault();
            const targetElement = targetId === '#' ? document.body : document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
            removeActiveClass();
            nav.classList.add('active');
        }
    })
})

// Handle other internal links (Hire Me, My Projects, etc.)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    if (!anchor.closest('.floating__nav')) { // Skip those already handled
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }
});


//======RESUME======//
const resumeRight = document.querySelector('.resume__right');
const experienceContent = `<h4>Projects & Experience</h4>
                    <ul>
                        <li>
                           <h6>2024 - Present</h6>
                            <h5>Abroad Sathi</h5>
                            <p>Manual & Automation Testing. Developed test cases and performed comprehensive test execution for web features.</p>
                        </li>
                        <li>
                           <h6>2024</h6>
                            <h5>Sauce Demo</h5>
                            <p>Selenium Automation. Automated E2E flows including login, cart validation, and checkout processes.</p>
                        </li>
                        <li>
                           <h6>2024</h6>
                            <h5>RCV Academy</h5>
                            <p>Automation Testing. Handled complex web elements like iframes, alerts, and dynamic dropdowns using Selenium.</p>
                        </li>
                        <li>
                           <h6>2024</h6>
                            <h5>Sanitize Email</h5>
                            <p>API & Logic Testing. Verified email format sanitization and input validation logic.</p>
                        </li>
                    </ul>
`
const experienceBtn = document.querySelector('.experience__btn')
experienceBtn.addEventListener('click', () => {
    resumeRight.innerHTML = experienceContent;
    resumeRight.className = 'resume__right'
    experienceBtn.classList.add('primary')
    //remove classes from other buttons
    aboutMeBtn.classList.remove('primary');
    educationBtn.classList.remove('primary');
    skillsBtn.classList.remove('primary');
})
//set experience content as the default content for resume right when page loads
resumeRight.innerHTML = experienceContent;


//======EDUCATION======//
const educationBtn = document.querySelector('.education__btn');
const educationContent = `<h4>Education</h4>
                    <p>
                        I hold a Bachelor of Technology in Information Technology, providing me with a solid technical foundation for my career in Quality Assurance.
                    </p>
                    <ul>
                        <li>
                           <h5>Lovely Professional University</h5>
                            <p>
                            B.Tech in Information Technology (2019 - 2023)
                            </p>
                        </li>
                        <li>
                            <h5>SkillShikshya</h5>
                             <p>
                             Certification in Quality Assurance (2025)
                             </p>
                        </li>
                    </ul>`
educationBtn.addEventListener('click', () => {
    resumeRight.innerHTML = educationContent;
    resumeRight.className = ' resume__right education'
    educationBtn.classList.add('primary')
    //remove classes from other buttons
    aboutMeBtn.classList.remove('primary');
    skillsBtn.classList.remove('primary');
    experienceBtn.classList.remove('primary');
})

//======SKILLS======//
const skillsContent = `<h4>Technical Skills</h4>
                    <p>
                        Proficient in a wide array of testing methodologies and tools, ensuring high standards of software quality.
                    </p>
                    <ul>
                        <li>
                            <h5>Manual Testing</h5>
                            <p>Test case design, execution, defect reporting, and exploratory testing.</p>
                        </li>
                        <li>
                            <h5>Test Automation</h5>
                            <p>Developed Selenium scripts using POM; applied implicit/explicit waits for synchronization.</p>
                        </li>
                        <li>
                            <h5>API & Performance</h5>
                            <p>API testing via Postman/Swagger; Load testing using JMeter (GUI & Non-GUI modes).</p>
                        </li>
                    </ul>`
const skillsBtn = document.querySelector('.skills__btn')
skillsBtn.addEventListener('click', () => {
    resumeRight.innerHTML = skillsContent;
    resumeRight.className = 'resume__right skills'
    skillsBtn.classList.add('primary')
    //remove classes from other buttons
    aboutMeBtn.classList.remove('primary');
    educationBtn.classList.remove('primary');
    experienceBtn.classList.remove('primary');
})
//======ABOUT ME======//
const aboutMeContent = `<h4>About Me</h4>
                    <p>
                        I am a motivated and detail-oriented QA professional with hands-on experience in software testing methodologies and quality assurance practices. Known for analytical thinking, clear communication, and a systematic approach to problem-solving.
                    </p>
                    <ul>
                        <li>
                            <h5>Goal</h5>
                            <p>Dedicated to delivering high-quality software and continuous professional growth.</p>
                        </li>
                        <li>
                            <h5>Tools</h5>
                            <p>Selenium WebDriver, POM, Postman, Swagger, JMeter, Git, GitHub.</p>
                        </li>
                    </ul>`
const aboutMeBtn = document.querySelector('.aboutme__btn')
aboutMeBtn.addEventListener('click', () => {
    resumeRight.innerHTML = aboutMeContent;
    resumeRight.className = 'resume__right aboutme'
    aboutMeBtn.classList.add('primary')
    //remove classes from other buttons
    educationBtn.classList.remove('primary');
    skillsBtn.classList.remove('primary');
    experienceBtn.classList.remove('primary');
})

//========MIXITUP FILTERING========//
const containerEl = document.querySelector('.projects__container')
const mixer = window['mixitup'](containerEl, {
    animation: {
        enable: false
    }
})
mixer.filter('*')

//========SWIPER========//
const swiper = new window['Swiper']('.swiper', {
    // Optional parameters
    direction: 'horizontal',
    loop: true,
    slidesPerView: 1,
    spaceBetween: 30,

    // If we need pagination
    pagination: {
        el: '.swiper-pagination',
        clickable: true,
    },
    breakpoints: {
        600: {
            slidesPerView: 2
        },
        1024: {
            slidesPerView: 3
        }
    }


});




//========THEME TOGGLE========//
const themeToggler = document.querySelector('.nav__theme-btn')
themeToggler.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme-variables')
    if (!document.body.classList.contains('dark-theme-variables')) {
        themeToggler.innerHTML = `<i class="uil uil-moon"></i>`
        window.localStorage.setItem('portfolio-theme', '')
    } else {
        themeToggler.innerHTML = `<i class="uil uil-sun"></i>`
        window.localStorage.setItem('portfolio-theme', 'dark-theme-variables')
    }
})

//use theme from local storage on page load
const bodyClass = window.localStorage.getItem('portfolio-theme');
if (bodyClass) {
    document.body.className = bodyClass;
}



// Contact form submission
const contactForm = /** @type {HTMLFormElement} */ (document.getElementById('contactForm'));
const formMessage = document.getElementById('formMessage');

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = /** @type {HTMLButtonElement} */ (contactForm.querySelector('button[type="submit"]'));
    const originalText = submitBtn.textContent;

    // Show loading state
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;
    formMessage.style.display = 'none';

    try {
        const nameInput = /** @type {HTMLInputElement} */ (document.getElementById('name'));
        const emailInput = /** @type {HTMLInputElement} */ (document.getElementById('email'));
        const subjectInput = /** @type {HTMLInputElement} */ (document.getElementById('subject'));
        const messageInput = /** @type {HTMLTextAreaElement} */ (document.getElementById('message'));

        const formData = {
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            subject: subjectInput.value.trim(),
            message: messageInput.value.trim()
        };


        // Determine API URL based on environment
        const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        // Replace this with your actual Koyeb URL once deployed
        const API_BASE_URL = isLocal ? `http://localhost:${window.location.port || 8000}` : 'https://your-app-name.koyeb.app';
        const response = await fetch(`${API_BASE_URL}/submit-contact`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok && data.success) {
            formMessage.textContent = data.message;
            formMessage.style.color = 'green';
            formMessage.style.display = 'block';
            contactForm.reset();
        } else {
            throw new Error(data.message || 'Server error');
        }
    } catch (error) {
        console.error('Error:', error);
        formMessage.textContent = error.message || 'There was an error sending your message. Please try again.';
        formMessage.style.color = 'red';
        formMessage.style.display = 'block';
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});