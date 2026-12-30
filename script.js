(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  document.documentElement.classList.add("js");

  /* ========================================================================
     0. Animated Loading Screen (fast, non-blocking, skips for reduced motion)
     ======================================================================== */
  var preloader = document.getElementById("preloader");
  if (preloader && !reduce) {
    preloader.classList.add("is-active");
    var dismissed = false;
    function dismissPreloader() {
      if (dismissed) return;
      dismissed = true;
      preloader.classList.remove("is-active");
      preloader.classList.add("is-done");
      setTimeout(function () {
        if (preloader.parentNode) preloader.parentNode.removeChild(preloader);
      }, 450);
    }
    setTimeout(dismissPreloader, 720);
    window.addEventListener("load", function () {
      setTimeout(dismissPreloader, 260);
    });
    // Hard safety cap so it can never linger
    setTimeout(dismissPreloader, 1500);
  }

  /* ========================================================================
     1. Boot Typing Sequence (Safe DOM APIs only — zero innerHTML)
     ======================================================================== */
  var bootLines = [
    "$ whoami",
    "jay-kulkarni",
    "",
    "$ role",
    "Cybersecurity Engineer",
    "",
    "$ interests",
    "Penetration Testing",
    "Network Security",
    "Digital Forensics",
    "Threat Detection",
    "",
    "$ status",
    "Available for Cybersecurity Opportunities"
  ];

  var bootEl = document.getElementById("boot");
  var replayBtn = document.getElementById("replayBoot");
  var bootTimer = null;

  function paintBoot(text) {
    if (!bootEl) return;
    bootEl.textContent = "";
    var lines = text.split("\n");
    lines.forEach(function (line, idx) {
      if (line.indexOf("$ ") === 0) {
        var promptSpan = document.createElement("span");
        promptSpan.className = "term-prompt";
        promptSpan.textContent = "$";
        bootEl.appendChild(promptSpan);
        bootEl.appendChild(document.createTextNode(line.slice(1)));
      } else if (line.indexOf("Available for Cybersecurity") === 0) {
        var statusSpan = document.createElement("span");
        statusSpan.className = "term-status";
        statusSpan.textContent = line;
        bootEl.appendChild(statusSpan);
      } else {
        bootEl.appendChild(document.createTextNode(line));
      }
      if (idx < lines.length - 1) {
        bootEl.appendChild(document.createTextNode("\n"));
      }
    });
  }

  function runBoot() {
    if (!bootEl) return;
    if (bootTimer) {
      clearTimeout(bootTimer);
      bootTimer = null;
    }
    if (reduce) {
      paintBoot(bootLines.join("\n"));
      return;
    }
    var li = 0;
    var ci = 0;
    var out = "";

    function step() {
      if (li >= bootLines.length) return;
      var line = bootLines[li];
      if (line === "") {
        out += "\n";
        li++;
        ci = 0;
        paintBoot(out);
        bootTimer = setTimeout(step, 90);
        return;
      }
      if (ci < line.length) {
        out += line.charAt(ci++);
        paintBoot(out);
        bootTimer = setTimeout(step, line.indexOf("$ ") === 0 ? 28 : 16);
      } else {
        if (li < bootLines.length - 1) {
          out += "\n";
        }
        li++;
        ci = 0;
        paintBoot(out);
        bootTimer = setTimeout(step, line.indexOf("$ ") === 0 ? 180 : 95);
      }
    }

    paintBoot("");
    step();
  }

  runBoot();
  if (replayBtn) {
    replayBtn.addEventListener("click", runBoot);
  }

  /* ========================================================================
     2. Rules of Engagement Redact Toggle (preserved feature)
     ======================================================================== */
  var redactButtons = document.querySelectorAll(".redact");
  redactButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var pressed = btn.getAttribute("aria-pressed") === "true";
      btn.setAttribute("aria-pressed", pressed ? "false" : "true");
    });
  });

  /* ========================================================================
     3. Interactive Mini Terminal Commands
     ======================================================================== */
  var cliForm = document.getElementById("cliForm");
  var cliInput = document.getElementById("cliInput");
  var cliOutput = document.getElementById("cliOutput");

  var commands = {
    help: [
      "Available commands:",
      "  whoami     - profile overview",
      "  exp        - remote internships",
      "  projects   - featured builds & labs",
      "  skills     - core technical stack",
      "  certs      - TryHackMe certifications",
      "  contact    - email, phone & links",
      "  declassify - reveal rules of engagement",
      "  clear      - clear terminal output"
    ].join("\n"),
    whoami: "Jay Kulkarni\nCybersecurity Engineer | Ethical Hacker | Penetration Tester\nB.Tech Computer Engineering, NMIMS MPSTME, Shirpur (2028)\nLocation: Dhule, Maharashtra, India",
    exp: "1) Ethical Hacking Intern - INLIGHNX Global (Jul 2025 - Dec 2025, Remote)\n2) Cyber Security Intern - Elevate Labs (Sep 2025 - Oct 2025, Remote)",
    projects: "- Secure Community Network Environment (Ongoing)\n- AI-Based Honeypot (Honeytrap)\n- SQL Injection Lab (2025)\n- HTML Injection Research (2025)\n- Password Manager (Java, 2024)\n- Web Development: Mingle & Portfolio (2024)",
    skills: "Security: Penetration Testing, Vulnerability Assessment, Web App Security, Network Security, Digital Forensics, Incident Analysis\nTools: Kali Linux, Nmap, Wireshark, Metasploit, Burp Suite, FTK, Cellebrite\nCode: Python, Java, C/C++, JavaScript, SQL, Bash, HTML/CSS, Node.js",
    certs: "- Security Engineer | TryHackMe (Nov 2026, 65-hour path)\n- DevSecOps | TryHackMe (Sep 2026)",
    contact: "Email: kulkarnijay114@gmail.com\nPhone: +91 88884 16356\nGitHub: https://github.com/kulkarnijay114-del\nLinkedIn: jay-kulkarni"
  };

  if (cliForm && cliInput && cliOutput) {
    cliForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var raw = cliInput.value.trim();
      var cmd = raw.toLowerCase();
      cliInput.value = "";
      if (!cmd) return;

      if (cmd === "clear") {
        cliOutput.textContent = "";
        return;
      }
      if (cmd === "declassify") {
        redactButtons.forEach(function (btn) {
          btn.setAttribute("aria-pressed", "true");
        });
        cliOutput.textContent = "$ declassify\nRules of engagement revealed.";
        return;
      }
      if (Object.prototype.hasOwnProperty.call(commands, cmd)) {
        cliOutput.textContent = "$ " + cmd + "\n" + commands[cmd];
      } else {
        cliOutput.textContent = "$ " + raw + "\nCommand not found. Type 'help' to see available commands.";
      }
    });
  }

  /* ========================================================================
     4. Subtle Matrix / Cyber Rain Background (Canvas)
     ======================================================================== */
  var canvas = document.getElementById("rain");
  if (canvas && !reduce) {
    var ctx = canvas.getContext("2d");
    var chars = "01アイウエオカキクケコ#$%&*<>/";
    var fontSize = 14;
    var cols = 0;
    var drops = [];
    var lastFrame = 0;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cols = Math.max(1, Math.floor(canvas.width / (fontSize + 4)));
      drops = [];
      for (var i = 0; i < cols; i++) {
        drops[i] = Math.random() * (canvas.height / fontSize);
      }
    }

    function drawRain(timestamp) {
      if (!document.hidden && timestamp - lastFrame >= 65) {
        lastFrame = timestamp;
        ctx.fillStyle = "rgba(5, 9, 17, 0.14)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = fontSize + "px monospace";
        for (var i = 0; i < cols; i++) {
          ctx.fillStyle = i % 5 === 0 ? "#22d3ee" : "#00ff88";
          var glyph = chars.charAt(Math.floor(Math.random() * chars.length));
          ctx.fillText(glyph, i * (fontSize + 4), drops[i] * fontSize);
          if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
            drops[i] = 0;
          }
          drops[i]++;
        }
      }
      window.requestAnimationFrame(drawRain);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    window.requestAnimationFrame(drawRain);
  }

  /* ========================================================================
     4b. Subtle Performance-Optimised Particle Network (desktop/tablet)
     ======================================================================== */
  var pCanvas = document.getElementById("particles");
  if (pCanvas && !reduce && window.innerWidth >= 640) {
    var pCtx = pCanvas.getContext("2d");
    var nodes = [];
    var pCount = window.innerWidth >= 1024 ? 34 : 18;
    var maxDist = window.innerWidth >= 1024 ? 130 : 95;
    var pLast = 0;

    function initParticles() {
      pCanvas.width = window.innerWidth;
      pCanvas.height = window.innerHeight;
      nodes = [];
      for (var i = 0; i < pCount; i++) {
        nodes.push({
          x: Math.random() * pCanvas.width,
          y: Math.random() * pCanvas.height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.4 + 0.9,
          c: i % 3 === 0 ? "34, 211, 238" : "0, 255, 136"
        });
      }
    }

    function drawParticles(timestamp) {
      if (!document.hidden && timestamp - pLast >= 32) {
        pLast = timestamp;
        pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);

        for (var i = 0; i < nodes.length; i++) {
          var n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > pCanvas.width) n.vx *= -1;
          if (n.y < 0 || n.y > pCanvas.height) n.vy *= -1;

          pCtx.beginPath();
          pCtx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          pCtx.fillStyle = "rgba(" + n.c + ", 0.55)";
          pCtx.fill();

          for (var j = i + 1; j < nodes.length; j++) {
            var m = nodes[j];
            var dx = n.x - m.x;
            var dy = n.y - m.y;
            var dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < maxDist) {
              var alpha = (1 - dist / maxDist) * 0.14;
              pCtx.beginPath();
              pCtx.moveTo(n.x, n.y);
              pCtx.lineTo(m.x, m.y);
              pCtx.strokeStyle = "rgba(0, 255, 136, " + alpha.toFixed(3) + ")";
              pCtx.lineWidth = 0.8;
              pCtx.stroke();
            }
          }
        }
      }
      window.requestAnimationFrame(drawParticles);
    }

    initParticles();
    window.addEventListener("resize", function () {
      if (window.innerWidth < 640) {
        pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
        return;
      }
      initParticles();
    });
    window.requestAnimationFrame(drawParticles);
  }

  /* ========================================================================
     4c. Non-Interfering Ambient Cursor Spotlight (fine pointer desktop only)
     ======================================================================== */
  var cursorGlow = document.getElementById("cursorGlow");
  if (cursorGlow && finePointer && !reduce) {
    var gx = -500;
    var gy = -500;
    var tx = -500;
    var ty = -500;
    var glowStarted = false;

    window.addEventListener("pointermove", function (event) {
      if (event.pointerType !== "mouse") return;
      tx = event.clientX - 170;
      ty = event.clientY - 170;
      if (!glowStarted) {
        glowStarted = true;
        gx = tx;
        gy = ty;
        cursorGlow.classList.add("is-visible");
      }
    }, { passive: true });

    document.addEventListener("mouseleave", function () {
      cursorGlow.classList.remove("is-visible");
    });

    document.addEventListener("mouseenter", function () {
      if (glowStarted) cursorGlow.classList.add("is-visible");
    });

    (function animateGlow() {
      gx += (tx - gx) * 0.14;
      gy += (ty - gy) * 0.14;
      cursorGlow.style.transform = "translate3d(" + gx.toFixed(1) + "px, " + gy.toFixed(1) + "px, 0)";
      window.requestAnimationFrame(animateGlow);
    })();
  }

  /* ========================================================================
     5. Mobile Navigation Drawer
     ======================================================================== */
  var navToggle = document.getElementById("navToggle");
  var navMenu = document.getElementById("navMenu");

  function closeMenu() {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", "false");
    navMenu.classList.remove("open");
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      var isOpen = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    navMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
  }

  /* ========================================================================
     6. Scroll Progress, Active Nav Spy & Back-to-Top
     ======================================================================== */
  var scrollProgress = document.getElementById("scrollProgress");
  var siteHeader = document.querySelector(".site-header");
  var backToTop = document.getElementById("backToTop");
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-menu a[href^='#']"));

  function onScroll() {
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

    if (siteHeader) {
      siteHeader.classList.toggle("scrolled", scrollTop > 20);
    }

    if (scrollProgress) {
      scrollProgress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    if (backToTop) {
      if (scrollTop > 420) {
        backToTop.classList.add("visible");
      } else {
        backToTop.classList.remove("visible");
      }
    }

    var currentId = "";
    sections.forEach(function (sec) {
      var rect = sec.getBoundingClientRect();
      if (rect.top <= 160) {
        currentId = sec.id;
      }
    });

    if (scrollTop + window.innerHeight >= document.documentElement.scrollHeight - 40 && sections.length) {
      currentId = sections[sections.length - 1].id;
    }

    navLinks.forEach(function (link) {
      var target = link.getAttribute("href").slice(1);
      if (target === currentId) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  /* ========================================================================
     7. Project Category Filter
     ======================================================================== */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var projectCards = document.querySelectorAll(".project-card");

  if (finePointer && !reduce) {
    projectCards.forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        if (event.pointerType !== "mouse") return;
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", (event.clientX - rect.left).toFixed(1) + "px");
        card.style.setProperty("--my", (event.clientY - rect.top).toFixed(1) + "px");
      }, { passive: true });
    });
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) {
        var isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", isActive ? "true" : "false");
      });
      projectCards.forEach(function (card) {
        var category = card.getAttribute("data-category");
        var show = filter === "all" || category === filter;
        card.classList.remove("is-entering");
        card.classList.toggle("is-hidden", !show);
        if (show) {
          void card.offsetWidth;
          card.classList.add("in-view", "is-entering");
        }
      });
    });
  });

  /* ========================================================================
     8. Live Skills & Tools Filter
     ======================================================================== */
  var skillSearch = document.getElementById("skillSearch");
  var skillClear = document.getElementById("skillClear");
  var skillStatus = document.getElementById("skillStatus");
  var skillCards = document.querySelectorAll(".skill-card");

  function filterSkills() {
    if (!skillSearch) return;
    var query = skillSearch.value.trim().toLowerCase();
    if (skillClear) {
      skillClear.hidden = query.length === 0;
    }

    var matchCount = 0;
    skillCards.forEach(function (card) {
      var chips = card.querySelectorAll(".chip");
      var cardMatches = 0;
      chips.forEach(function (chip) {
        var label = chip.textContent.toLowerCase();
        if (!query) {
          chip.classList.remove("is-match", "is-dim");
          cardMatches++;
        } else if (label.indexOf(query) !== -1) {
          chip.classList.add("is-match");
          chip.classList.remove("is-dim");
          cardMatches++;
          matchCount++;
        } else {
          chip.classList.remove("is-match");
          chip.classList.add("is-dim");
        }
      });
      card.classList.toggle("is-hidden", query.length > 0 && cardMatches === 0);
    });

    if (skillStatus) {
      if (!query) {
        skillStatus.textContent = "";
      } else if (matchCount === 0) {
        skillStatus.textContent = "No skills or tools match '" + skillSearch.value.trim() + "'.";
      } else {
        skillStatus.textContent = matchCount + (matchCount === 1 ? " match found." : " matches found.");
      }
    }
  }

  if (skillSearch) {
    skillSearch.addEventListener("input", filterSkills);
  }
  if (skillClear && skillSearch) {
    skillClear.addEventListener("click", function () {
      skillSearch.value = "";
      filterSkills();
      skillSearch.focus();
    });
  }

  /* ========================================================================
     9. Copy to Clipboard with Toast Feedback
     ======================================================================== */
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("visible");
    }, 2400);
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      if (!text) return;

      function onDone() {
        var orig = btn.textContent;
        btn.textContent = "Copied!";
        showToast("Copied to clipboard");
        setTimeout(function () {
          btn.textContent = orig;
        }, 1600);
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(onDone, function () {
          if (fallbackCopy(text)) onDone();
          else showToast("Unable to copy automatically");
        });
      } else if (fallbackCopy(text)) {
        onDone();
      } else {
        showToast("Unable to copy automatically");
      }
    });
  });

  /* ========================================================================
     10. Client-Side Validated & Sanitised Contact Form
     ======================================================================== */
  var contactForm = document.getElementById("contactForm");
  var cfName = document.getElementById("cfName");
  var cfEmail = document.getElementById("cfEmail");
  var cfSubject = document.getElementById("cfSubject");
  var cfMessage = document.getElementById("cfMessage");
  var cfWebsite = document.getElementById("cfWebsite");
  var errName = document.getElementById("errName");
  var errEmail = document.getElementById("errEmail");
  var errSubject = document.getElementById("errSubject");
  var errMessage = document.getElementById("errMessage");
  var charCount = document.getElementById("charCount");
  var formFeedback = document.getElementById("formFeedback");
  var cfReset = document.getElementById("cfReset");

  function sanitizeText(value, maxLen) {
    return String(value || "")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .replace(/[<>]/g, "")
      .trim()
      .slice(0, maxLen);
  }

  function setFieldError(input, errEl, message) {
    if (!input || !errEl) return;
    errEl.textContent = message;
    if (message) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  }

  function clearFormFeedback() {
    if (!formFeedback) return;
    formFeedback.textContent = "";
    formFeedback.classList.remove("is-error");
    formFeedback.hidden = true;
  }

  function updateCharCount() {
    if (!cfMessage || !charCount) return;
    charCount.textContent = cfMessage.value.length + " / 1500";
  }

  if (cfMessage) {
    cfMessage.addEventListener("input", updateCharCount);
    updateCharCount();
  }

  if (cfReset) {
    cfReset.addEventListener("click", function () {
      setFieldError(cfName, errName, "");
      setFieldError(cfEmail, errEmail, "");
      setFieldError(cfSubject, errSubject, "");
      setFieldError(cfMessage, errMessage, "");
      clearFormFeedback();
      setTimeout(updateCharCount, 0);
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      clearFormFeedback();

      // Basic anti-spam honeypot check
      if (cfWebsite && cfWebsite.value.trim() !== "") {
        return;
      }

      var name = sanitizeText(cfName.value, 80);
      var email = sanitizeText(cfEmail.value, 120).replace(/[\r\n]/g, "");
      var subject = sanitizeText(cfSubject.value, 100).replace(/[\r\n]/g, "") || "Portfolio Inquiry";
      var message = sanitizeText(cfMessage.value, 1500);

      var valid = true;
      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      if (name.length < 2) {
        setFieldError(cfName, errName, "Please enter your name (at least 2 characters).");
        valid = false;
      } else {
        setFieldError(cfName, errName, "");
      }

      if (!emailPattern.test(email)) {
        setFieldError(cfEmail, errEmail, "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError(cfEmail, errEmail, "");
      }

      if (cfSubject.value.length > 100) {
        setFieldError(cfSubject, errSubject, "Subject must be 100 characters or fewer.");
        valid = false;
      } else {
        setFieldError(cfSubject, errSubject, "");
      }

      if (message.length < 10) {
        setFieldError(cfMessage, errMessage, "Please enter a message (at least 10 characters).");
        valid = false;
      } else {
        setFieldError(cfMessage, errMessage, "");
      }

      if (!valid) {
        if (formFeedback) {
          formFeedback.classList.add("is-error");
          formFeedback.textContent = "Please fix the highlighted fields before continuing.";
          formFeedback.hidden = false;
        }
        return;
      }

      var formattedBody =
        "Name: " + name + "\n" +
        "Email: " + email + "\n\n" +
        message;

      var mailtoHref =
        "mailto:kulkarnijay114@gmail.com?subject=" +
        encodeURIComponent("[Portfolio] " + subject) +
        "&body=" +
        encodeURIComponent(formattedBody);

      if (formFeedback) {
        formFeedback.textContent = "";
        var msgSpan = document.createElement("span");
        msgSpan.textContent = "Draft validated and ready. Open it in your email app or copy the message below.";
        formFeedback.appendChild(msgSpan);

        var actions = document.createElement("div");
        actions.className = "feedback-actions";

        var openLink = document.createElement("a");
        openLink.className = "copy-btn";
        openLink.href = mailtoHref;
        openLink.textContent = "Open Email App";
        actions.appendChild(openLink);

        var copyMsgBtn = document.createElement("button");
        copyMsgBtn.type = "button";
        copyMsgBtn.className = "copy-btn";
        copyMsgBtn.textContent = "Copy Message";
        copyMsgBtn.addEventListener("click", function () {
          var fullText = "To: kulkarnijay114@gmail.com\nSubject: [Portfolio] " + subject + "\n\n" + formattedBody;
          if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(fullText).then(
              function () {
                copyMsgBtn.textContent = "Copied!";
                showToast("Message copied to clipboard");
              },
              function () {
                if (fallbackCopy(fullText)) {
                  copyMsgBtn.textContent = "Copied!";
                  showToast("Message copied to clipboard");
                }
              }
            );
          } else if (fallbackCopy(fullText)) {
            copyMsgBtn.textContent = "Copied!";
            showToast("Message copied to clipboard");
          }
        });
        actions.appendChild(copyMsgBtn);

        formFeedback.appendChild(actions);
        formFeedback.hidden = false;
      }

      showToast("Email draft ready");
    });
  }

  /* ========================================================================
     11. Scroll Reveal & Section Transition Animations (IntersectionObserver)
     ======================================================================== */
  var reveals = document.querySelectorAll(".reveal");
  if (!reduce && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    reveals.forEach(function (el) {
      observer.observe(el);
    });

    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            sectionObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    sections.forEach(function (sec) {
      sectionObserver.observe(sec);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("in-view");
    });
    sections.forEach(function (sec) {
      sec.classList.add("in-view");
    });
  }
})();
