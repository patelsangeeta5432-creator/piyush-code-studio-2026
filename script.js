/* =========================================
   PIYUSH CODE STUDIO
========================================= */


const editor =
    document.getElementById("editor");

const preview =
    document.getElementById("preview");

const consoleOutput =
    document.getElementById("consoleOutput");

const lineNumbers =
    document.getElementById("lineNumbers");

const languageLabel =
    document.getElementById("language");


/* =========================================
   FILE DATA
========================================= */

const files = {

    html: {
        name: "index.html",

        code:
`<!DOCTYPE html>
<html>
<head>
    <title>Piyush Website</title>
</head>

<body>

    <div class="container">

        <h1>Hello, Piyush! 🚀</h1>

        <p>
            Welcome to Piyush Code Studio.
        </p>

        <button onclick="hello()">
            Click Me
        </button>

    </div>

</body>
</html>`
    },


    css: {
        name: "style.css",

        code:
`body {
    margin: 0;
    font-family: Arial;
    background: #101827;
    color: white;
}

.container {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
}

h1 {
    color: #8b5cf6;
    font-size: 48px;
}

p {
    color: #94a3b8;
    font-size: 18px;
}

button {
    padding: 13px 25px;
    border: none;
    border-radius: 10px;
    background: #7c3aed;
    color: white;
    cursor: pointer;
}

button:hover {
    background: #4f46e5;
}`
    },


    js: {
        name: "script.js",

        code:
`function hello() {

    alert(
        "Hello from Piyush Code Studio 🚀"
    );

}

console.log(
    "Piyush Code Studio is running!"
);`
    },


    python: {
        name: "main.py",

        code:
`name = "Piyush"

print("Hello", name)

for i in range(1, 6):
    print("Coding:", i)

print("Python is running! 🚀")`
    }

};


let currentFile = "html";


/* =========================================
   OPEN FILE
========================================= */

function openFile(type) {

    currentFile = type;

    editor.value =
        files[type].code;

    document
        .querySelectorAll(".tab")
        .forEach(tab => {

            tab.classList.remove("active");

            if (
                tab.dataset.file === type
            ) {

                tab.classList.add("active");

            }

        });


    document
        .querySelectorAll(".file")
        .forEach(file => {

            file.classList.remove("active");

        });


    const fileIndex = {

        html: 0,
        css: 1,
        js: 2,
        python: 3

    };


    const sidebarFiles =
        document.querySelectorAll(".file");

    if (sidebarFiles[fileIndex[type]]) {

        sidebarFiles[
            fileIndex[type]
        ].classList.add("active");

    }


    languageLabel.textContent =
        type === "html"
            ? "HTML"
            : type === "css"
                ? "CSS"
                : type === "js"
                    ? "JavaScript"
                    : "Python";


    updateLineNumbers();

    if (
        type === "html" ||
        type === "css" ||
        type === "js"
    ) {

        runCode();

    }

}


/* =========================================
   SAVE CURRENT FILE
========================================= */

function saveCurrentFile() {

    files[currentFile].code =
        editor.value;

}


/* =========================================
   EDITOR INPUT
========================================= */

editor.addEventListener(
    "input",
    function() {

        saveCurrentFile();

        updateLineNumbers();

        if (
            currentFile === "html" ||
            currentFile === "css" ||
            currentFile === "js"
        ) {

            runCode();

        }

    }
);


/* =========================================
   TAB KEY
========================================= */

editor.addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Tab") {

            event.preventDefault();

            const start =
                editor.selectionStart;

            const end =
                editor.selectionEnd;

            editor.value =
                editor.value.substring(
                    0,
                    start
                )
                +
                "    "
                +
                editor.value.substring(
                    end
                );

            editor.selectionStart =
                editor.selectionEnd =
                    start + 4;

            saveCurrentFile();

            updateLineNumbers();

        }


        /* Ctrl + Enter = Run */

        if (
            event.ctrlKey &&
            event.key === "Enter"
        ) {

            event.preventDefault();

            runCode();

        }

    }
);


/* =========================================
   LINE NUMBERS
========================================= */

function updateLineNumbers() {

    const lines =
        editor.value.split("\n").length;

    let numbers = "";

    for (
        let i = 1;
        i <= lines;
        i++
    ) {

        numbers += i + "\n";

    }

    lineNumbers.textContent =
        numbers;

}


/* =========================================
   SCROLL LINE NUMBERS
========================================= */

editor.addEventListener(
    "scroll",
    function() {

        lineNumbers.scrollTop =
            editor.scrollTop;

    }
);


/* =========================================
   RUN CODE
========================================= */

function runCode() {

    saveCurrentFile();

    if (currentFile === "python") {

        runPython();

        return;

    }


    const html =
        files.html.code;

    const css =
        files.css.code;

    const js =
        files.js.code;


    const output = `

<!DOCTYPE html>

<html>

<head>

<meta charset="UTF-8">

<meta name="viewport"
content="width=device-width,
initial-scale=1.0">

<style>

${css}

</style>

</head>

<body>

${extractBody(html)}

<script>

${js}

<\/script>

</body>

</html>

`;


    preview.srcdoc =
        output;


    log(
        "✓ HTML/CSS/JavaScript executed successfully."
    );

}


/* =========================================
   EXTRACT BODY
========================================= */

function extractBody(html) {

    const match =
        html.match(
            /<body[^>]*>([\s\S]*)<\/body>/i
        );

    if (match) {

        return match[1];

    }

    return html;

}


/* =========================================
   PYTHON
========================================= */

let pyodide = null;

let pythonLoading = false;


async function loadPython() {

    if (pyodide) return pyodide;

    if (pythonLoading) return;

    pythonLoading = true;

    log(
        "Loading Python engine..."
    );

    try {

        pyodide =
            await loadPyodide();

        log(
            "✓ Python engine loaded."
        );

        return pyodide;

    } catch (error) {

        log(
            "Python loading error: "
            + error.message
        );

    }

}


async function runPython() {

    const code =
        files.python.code;

    const py =
        await loadPython();

    if (!py) return;

    try {

        let output = "";

        py.setStdout({

            batched:
                data => {

                    output += data;

                }

        });


        await py.runPythonAsync(
            code
        );


        log(
            "🐍 Python Output:\n\n"
            +
            (
                output ||
                "Program finished successfully."
            )
        );


    } catch (error) {

        log(
            "❌ Python Error:\n\n"
            +
            error
        );

    }

}


/* =========================================
   CONSOLE
========================================= */

function log(message) {

    consoleOutput.textContent =
        message;

}


function clearConsole() {

    consoleOutput.textContent =
        "Terminal cleared.\n";

}


/* =========================================
   SAVE PROJECT
========================================= */

function saveProject() {

    localStorage.setItem(
        "piyushCodeProject",
        JSON.stringify(files)
    );

    log(
        "✓ Project saved in browser storage."
    );

}


/* =========================================
   LOAD PROJECT
========================================= */

function loadProject() {

    const saved =
        localStorage.getItem(
            "piyushCodeProject"
        );

    if (!saved) return;

    try {

        const data =
            JSON.parse(saved);

        Object.assign(
            files,
            data
        );

    } catch (error) {

        console.log(error);

    }

}


/* =========================================
   DOWNLOAD PROJECT
========================================= */

function downloadProject() {

    saveCurrentFile();

    if (currentFile === "python") {

        downloadFile(
            "main.py",
            files.python.code,
            "text/plain"
        );

        return;

    }


    const html =
        files.html.code;

    const css =
        files.css.code;

    const js =
        files.js.code;


    const finalCode = `

${html}

<style>

${css}

</style>

<script>

${js}

<\/script>

`;


    downloadFile(
        "piyush-website.html",
        finalCode,
        "text/html"
    );


    log(
        "✓ Website exported successfully."
    );

}


/* =========================================
   DOWNLOAD HELPER
========================================= */

function downloadFile(
    filename,
    content,
    type
) {

    const blob =
        new Blob(
            [content],
            { type: type }
        );

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

    a.download = filename;

    document.body.appendChild(a);

    a.click();

    a.remove();

    URL.revokeObjectURL(url);

}


/* =========================================
   CLEAR
========================================= */

function clearEditor() {

    if (
        !confirm(
            "Clear current file?"
        )
    ) return;

    editor.value = "";

    saveCurrentFile();

    updateLineNumbers();

    runCode();

}


/* =========================================
   REFRESH PREVIEW
========================================= */

function refreshPreview() {

    runCode();

}


/* =========================================
   OPEN PREVIEW
========================================= */

function openPreview() {

    const html =
        files.html.code;

    const css =
        files.css.code;

    const js =
        files.js.code;


    const output = `

${html}

<style>

${css}

</style>

<script>

${js}

<\/script>

`;


    const blob =
        new Blob(
            [output],
            { type: "text/html" }
        );


    const url =
        URL.createObjectURL(blob);


    window.open(
        url,
        "_blank"
    );

}


/* =========================================
   KEYBOARD SHORTCUTS
========================================= */

document.addEventListener(
    "keydown",
    function(event) {

        /* Ctrl + S */

        if (
            event.ctrlKey &&
            event.key.toLowerCase() === "s"
        ) {

            event.preventDefault();

            saveProject();

        }


        /* Ctrl + Enter */

        if (
            event.ctrlKey &&
            event.key === "Enter"
        ) {

            event.preventDefault();

            runCode();

        }

    }
);


/* =========================================
   INITIALIZATION
========================================= */

loadProject();

openFile("html");

runCode();

log(
    "Piyush Code Studio ready.\n\n" +
    "Press Ctrl + Enter to run your code."
);