(function () {
    const root = document.getElementById("course-page");
    const course = window.courseCatalog.find(function (item) {
        return item.id === root.dataset.courseId;
    });
    const storageKey = "imani-code-club-v1";
    const state = { completedModules: [] };
    const notice = document.getElementById("course-notice");
    let noticeTimer;

    function showNotice(message) {
        notice.textContent = message;
        notice.hidden = false;
        window.clearTimeout(noticeTimer);
        noticeTimer = window.setTimeout(function () {
            notice.hidden = true;
        }, 4000);
    }

    function loadProgress() {
        try {
            const saved = localStorage.getItem(storageKey);
            if (!saved) return;
            const data = JSON.parse(saved);
            const validIds = course.curriculum.map(function (_, index) {
                return course.id + ":" + index;
            });
            state.completedModules = Array.isArray(data.completedModules)
                ? data.completedModules.filter(function (id) { return validIds.includes(id); })
                : [];
        } catch (error) {
            showNotice("Imeshindikana kusoma maendeleo yaliyohifadhiwa kwenye browser hii.");
        }
    }

    function saveProgress() {
        try {
            const saved = localStorage.getItem(storageKey);
            const data = saved ? JSON.parse(saved) : {};
            data.completedModules = Array.isArray(data.completedModules) ? data.completedModules : [];
            const otherCourses = data.completedModules.filter(function (id) {
                return !id.startsWith(course.id + ":");
            });
            data.completedModules = otherCourses.concat(state.completedModules);
            localStorage.setItem(storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            showNotice("Maendeleo hayakuhifadhiwa. Hakikisha browser inaruhusu local storage.");
            return false;
        }
    }

    function appendText(parent, tagName, className, text) {
        const element = document.createElement(tagName);
        if (className) element.className = className;
        element.textContent = text;
        parent.appendChild(element);
        return element;
    }

    function renderProgress() {
        const count = state.completedModules.length;
        const total = course.curriculum.length;
        const percent = Math.round((count / total) * 100);
        document.querySelector(".curriculum-count").textContent = count + " / " + total + " sehemu zimekamilika";
        document.querySelector(".progress-track").setAttribute("aria-valuenow", String(percent));
        document.querySelector(".progress-fill").style.width = percent + "%";
    }

    function toggleModule(moduleId, card, button, index) {
        const previousIndex = state.completedModules.indexOf(moduleId);
        const wasComplete = previousIndex !== -1;
        if (wasComplete) {
            state.completedModules.splice(previousIndex, 1);
        } else {
            state.completedModules.push(moduleId);
        }

        if (!saveProgress()) {
            if (wasComplete) {
                state.completedModules.splice(previousIndex, 0, moduleId);
            } else {
                state.completedModules.pop();
            }
            return;
        }

        card.classList.toggle("is-complete", !wasComplete);
        card.querySelector(".module-number").textContent = wasComplete ? String(index + 1) : "✓";
        card.querySelector(".module-status").textContent = wasComplete ? "Somo " + (index + 1) : "Imekamilika";
        button.textContent = wasComplete ? "Weka sehemu hii kuwa imekamilika" : "Imehitimu ✓";
        renderProgress();
        showNotice(wasComplete ? "Sehemu hii imerudishwa kwenye kozi yako." : "Maendeleo ya sehemu hii yamehifadhiwa.");
    }

    function renderCourse() {
        document.title = course.name + " — Imani Code Club";
        const brandRow = document.createElement("div");
        brandRow.className = "course-brand-row";
        const logo = document.createElement("img");
        logo.className = "course-language-logo";
        logo.src = course.logo;
        logo.alt = course.name + " logo";
        logo.width = 62;
        logo.height = 62;
        logo.addEventListener("error", function () {
            logo.hidden = true;
        }, { once: true });
        brandRow.appendChild(logo);
        appendText(brandRow, "span", "course-category", course.category);
        root.appendChild(brandRow);
        appendText(root, "h1", "", "Kozi ya " + course.name).id = "course-title";
        appendText(root, "p", "", course.description);

        const facts = document.createElement("section");
        facts.className = "course-facts";
        const meaning = document.createElement("article");
        meaning.className = "course-fact";
        appendText(meaning, "h2", "", "Lugha hii ni nini?");
        appendText(meaning, "p", "", course.meaning);
        const history = document.createElement("article");
        history.className = "course-fact";
        appendText(history, "h2", "", "Historia kwa ufupi");
        appendText(history, "p", "", course.history);
        const uses = document.createElement("article");
        uses.className = "course-fact";
        appendText(uses, "h2", "", "Inatumika wapi?");
        const usesList = document.createElement("ul");
        course.uses.forEach(function (use) {
            appendText(usesList, "li", "", use);
        });
        uses.appendChild(usesList);
        facts.append(meaning, history, uses);
        root.appendChild(facts);

        const start = document.createElement("section");
        start.className = "course-start";
        const startCopy = document.createElement("div");
        appendText(startCopy, "h2", "", "Uanze hapa");
        appendText(startCopy, "p", "", course.prerequisites);
        const firstCode = document.createElement("pre");
        firstCode.className = "course-first-code";
        const firstCodeContent = document.createElement("code");
        firstCodeContent.textContent = course.firstCode;
        firstCode.appendChild(firstCodeContent);
        start.append(startCopy, firstCode);
        root.appendChild(start);

        const walkthroughSection = document.createElement("section");
        walkthroughSection.className = "walkthrough-section";
        appendText(walkthroughSection, "h2", "", "Mifano iliyoelezwa hatua kwa hatua");
        appendText(walkthroughSection, "p", "walkthrough-intro", "Fungua mfano, soma code, kisha fuatilia kila hatua kabla ya kujaribu mwenyewe.");
        const walkthroughList = document.createElement("div");
        walkthroughList.className = "walkthrough-list";
        course.walkthroughs.forEach(function (walkthrough) {
            const details = document.createElement("details");
            details.className = "walkthrough-card";
            const summary = document.createElement("summary");
            summary.textContent = walkthrough.title;
            const content = document.createElement("div");
            content.className = "walkthrough-content";
            const codeBlock = document.createElement("pre");
            codeBlock.className = "module-example";
            const code = document.createElement("code");
            code.textContent = walkthrough.code;
            codeBlock.appendChild(code);
            content.appendChild(codeBlock);
            const steps = document.createElement("ol");
            steps.className = "walkthrough-steps";
            walkthrough.steps.forEach(function (step) {
                appendText(steps, "li", "", step);
            });
            content.appendChild(steps);
            details.append(summary, content);
            walkthroughList.appendChild(details);
        });
        walkthroughSection.appendChild(walkthroughList);
        root.appendChild(walkthroughSection);

        const heading = document.createElement("div");
        heading.className = "curriculum-heading";
        appendText(heading, "h2", "", "Mpangilio wa masomo");
        appendText(heading, "span", "curriculum-count", "");
        root.appendChild(heading);

        const progress = document.createElement("div");
        progress.className = "progress-track";
        progress.setAttribute("role", "progressbar");
        progress.setAttribute("aria-label", "Maendeleo ya kozi hii");
        progress.setAttribute("aria-valuemin", "0");
        progress.setAttribute("aria-valuemax", "100");
        const progressFill = document.createElement("div");
        progressFill.className = "progress-fill";
        progress.appendChild(progressFill);
        root.appendChild(progress);

        const moduleList = document.createElement("section");
        moduleList.className = "module-list";
        moduleList.id = "module-list";
        moduleList.setAttribute("aria-label", "Sehemu za kozi");
        course.curriculum.forEach(function (module, index) {
            const moduleId = course.id + ":" + index;
            const isComplete = state.completedModules.includes(moduleId);
            const details = document.createElement("details");
            details.className = "module-card" + (isComplete ? " is-complete" : "");

            const summary = document.createElement("summary");
            appendText(summary, "span", "module-number", isComplete ? "✓" : String(index + 1));
            appendText(summary, "span", "module-title", module.title);
            appendText(summary, "span", "module-stage", module.stage || (index < 5 ? "Msingi" : "Juu"));
            appendText(summary, "span", "module-status", isComplete ? "Imekamilika" : "Somo " + (index + 1));

            const content = document.createElement("div");
            content.className = "module-content";
            appendText(content, "p", "", module.goal);
            appendText(content, "h3", "", "Utajifunza");
            const lessonList = document.createElement("ol");
            lessonList.className = "module-lessons";
            module.lessons.forEach(function (lesson) {
                appendText(lessonList, "li", "", lesson);
            });
            content.appendChild(lessonList);

            const example = document.createElement("pre");
            example.className = "module-example";
            const code = document.createElement("code");
            code.textContent = module.example;
            example.appendChild(code);
            content.appendChild(example);

            if (module.guide && module.guide.length) {
                appendText(content, "h3", "", "Maelezo ya mfano");
                const guide = document.createElement("ol");
                guide.className = "module-lessons";
                module.guide.forEach(function (step) {
                    appendText(guide, "li", "", step);
                });
                content.appendChild(guide);
            }

            const task = document.createElement("p");
            task.className = "module-task";
            appendText(task, "strong", "", "Zoezi: ");
            task.appendChild(document.createTextNode(module.task));
            content.appendChild(task);

            const button = document.createElement("button");
            button.className = "module-complete";
            button.type = "button";
            button.textContent = isComplete ? "Imehitimu ✓" : "Weka sehemu hii kuwa imekamilika";
            button.addEventListener("click", function () {
                toggleModule(moduleId, details, button, index);
            });
            content.appendChild(button);
            details.append(summary, content);
            moduleList.appendChild(details);
        });
        root.appendChild(moduleList);
        renderProgress();
    }

    if (!course) {
        document.title = "Kozi haijapatikana — Imani Code Club";
        appendText(root, "h1", "", "Kozi haijapatikana").id = "course-title";
        appendText(root, "p", "", "Rudi kwenye ukurasa mkuu na uchague lugha nyingine.");
    } else {
        loadProgress();
        renderCourse();
    }
})();
