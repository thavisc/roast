document.addEventListener('DOMContentLoaded', () => {
    const btnRyan = document.getElementById('btnRyan');
    const btnMichael = document.getElementById('btnMichael');
    const btnAndy = document.getElementById('btnAndy');
    const btnLogan = document.getElementById('btnLogan');
    const btnIsaac = document.getElementById('btnIsaac');
    const apiKeyInput = document.getElementById('apiKey');
    const jokeDisplay = document.getElementById('jokeDisplay');

    // Load saved API key on startup
    const savedKey = localStorage.getItem('ryanOpenAIKey');
    if (savedKey) {
        apiKeyInput.value = savedKey;
    }

    const targets = {
        Ryan: [
            "he likes a girl named Rebecca",
            "he calls Rebecca 'mommy'",
            "he is basically on a leash held by Rebecca",
            "he is very old",
            "he is very lanky",
            "he is terrible at speaking Chinese"
        ],
        Michael: [
            "he likes a girl named Syun",
            "he gets walked like a dog by Syun",
            "he is in the biggest situationship with Syun",
            "they play games like touching each other's hands",
            "he is always alone in the library at 7am, but not studying—just watching kdrama",
            "he is terrible at League of Legends",
            "he is bad at badminton",
            "his girl Syun got rizzed up by Anthony"
        ],
        Andy: [
            "he is fat and likes food way too much",
            "he has a really low GPA",
            "he has absolutely zero rizz",
            "he is bad at badminton",
            "he is bad at Minecraft and always loses to William Xu in Minecraft PvP",
            "he is terrible at maths",
            "he is terrible at speaking Chinese",
            "he looks like a pedophile when wearing a hat"
        ],
        Logan: [
            "he says the n word a lot",
            "he has a xiaomi phone",
            "he has ring worms",
            "he likes a girl called Iris Chen",
            "he's fiending for another girl called Kiki",
            "he got rizzed up by a trans guy in Korea",
            "he won a 'submissive' tournament (classic Logan win)"
        ],
        Isaac: [
            "he always tries to aura farm but then loses all his aura by dropping suitcases",
            "he only says the n word when he's in immense pain — it comes out so emotionally",
            "he is painfully nonchalant about everything",
            "he completely fell off in basketball",
            "he makes reels for Yasmin Cheung's Instagram account"
        ]
    };

    async function handleRoastClick(targetName, btnElement) {
        const apiKey = apiKeyInput.value.trim();

        if (!apiKey) {
            showError("Oops! Please enter your OpenAI API key first.");
            apiKeyInput.focus();
            return;
        }

        if (!apiKey.startsWith("sk-")) {
            showError("Your API key should start with 'sk-'. Please check it.");
            apiKeyInput.focus();
            return;
        }

        // Save key for convenience
        localStorage.setItem('ryanOpenAIKey', apiKey);

        // Put UI in loading state
        setLoading(btnElement, true);

        try {
            const joke = await fetchJoke(apiKey, targetName);
            displayJoke(joke);
        } catch (error) {
            showError(error.message || "Failed to generate roast. Check your API key and network.");
        } finally {
            setLoading(btnElement, false);
        }
    }

    btnRyan.addEventListener('click', () => handleRoastClick('Ryan', btnRyan));
    btnMichael.addEventListener('click', () => handleRoastClick('Michael', btnMichael));
    btnAndy.addEventListener('click', () => handleRoastClick('Andy', btnAndy));
    btnLogan.addEventListener('click', () => handleRoastClick('Logan', btnLogan));
    btnIsaac.addEventListener('click', () => handleRoastClick('Isaac', btnIsaac));

    async function fetchJoke(apiKey, targetName) {
        const traits = targets[targetName];
        // Randomly pick 2 traits each time so the jokes stay fresh and punchy
        const shuffled = [...traits].sort(() => 0.5 - Math.random());
        const selectedTraits = shuffled.slice(0, 2);

        const systemPrompt = `You are a ruthless but hilarious stand-up comedian. Your target is a guy named ${targetName}.`;
        const userPrompt = `Write a short, punchy, and completely unique joke roasting ${targetName}. 
Here are the traits you must use for the joke (focus heavily on these to make it punchy):
${selectedTraits.map(t => '- ' + t).join('\n')}

Make it creative, unhinged, and very funny. No pleasantries, no intro, just give me the raw punchy joke.`;

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                temperature: 0.9,
                max_tokens: 150
            })
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            // Provide a clearer error message for auth errors
            if (response.status === 401) throw new Error("Invalid API key. Please check your OpenAI key.");
            throw new Error(errData.error?.message || "API request failed. You might be out of credits.");
        }

        const data = await response.json();
        return data.choices[0].message.content.trim();
    }

    function displayJoke(jokeText) {
        // Clear screen with custom element for styling/animation
        jokeDisplay.innerHTML = `<div class="joke-text" id="typewriterText"></div>`;
        const textElement = document.getElementById('typewriterText');

        // Classic Typewriter effect for added UX flair
        let i = 0;
        textElement.textContent = "";
        const interval = setInterval(() => {
            textElement.textContent += jokeText.charAt(i);
            i++;
            if (i >= jokeText.length) {
                clearInterval(interval);
            }
        }, 25); // very fast typing
    }

    function showError(msg) {
        jokeDisplay.innerHTML = `<div class="joke-text" style="color: #fb7185; text-shadow: 0 0 10px rgba(251, 113, 133, 0.5);">${msg}</div>`;
    }

    function setLoading(btnElement, isLoading) {
        const btnText = btnElement.querySelector('.btn-text');
        const btnLoader = btnElement.querySelector('.loader');

        if (isLoading) {
            btnRyan.disabled = true;
            btnMichael.disabled = true;
            btnAndy.disabled = true;
            btnLogan.disabled = true;
            btnIsaac.disabled = true;
            btnText.classList.add('hidden');
            btnLoader.classList.remove('hidden');
            jokeDisplay.innerHTML = `<div class="placeholder-text" style="animation: pulse 1.5s infinite ease-in-out;">Consulting the roast database...</div>`;
        } else {
            btnRyan.disabled = false;
            btnMichael.disabled = false;
            btnAndy.disabled = false;
            btnLogan.disabled = false;
            btnIsaac.disabled = false;
            btnText.classList.remove('hidden');
            btnLoader.classList.add('hidden');
        }
    }
});
