// create global object (named same as js file) so html page can access it.
var modalFw = {};

// IIFE (immediately executing anonymous function) that adorns modalFw with its methods.
(function () {

    // Create a backdrop (dims the page) and the modal window div, and attach them to <body>.
    // The modalStyle/modalBackdrop classes (see modalStyle.css) make them initially invisible.
    var backdrop = document.createElement("div");
    backdrop.className = "modalBackdrop";
    document.body.appendChild(backdrop);

    var modalWindow = document.createElement("div");
    modalWindow.className = "modalStyle";
    document.body.appendChild(modalWindow);

    var snackTimer = null; // so an old snackBar timeout cannot close a newer message

    hide();

    function hide() {
        modalWindow.classList.add("fadeOut");
        backdrop.classList.add("fadeOut");
    }

    function show(withBackdrop) {
        modalWindow.classList.remove("fadeOut");
        if (withBackdrop) {
            backdrop.classList.remove("fadeOut");
        }
    }

    // Empties the modal window, then adds (optionally) an X button and the message.
    // textContent (not innerHTML) is used so that data from the db cannot inject HTML.
    function buildWindow(message, withX) {
        clearTimeout(snackTimer);
        modalWindow.innerHTML = "";

        if (withX) {
            var xButton = document.createElement("span");
            xButton.className = "x";
            xButton.textContent = "\u00D7";
            xButton.onclick = hide;
            modalWindow.appendChild(xButton);
        }

        var messageArea = document.createElement("p");
        messageArea.textContent = message;
        modalWindow.appendChild(messageArea);
    }

    modalFw.alert = function (message) {
        console.log("function modalFw.alert was called with message " + message);
        buildWindow(message, true);
        show(true);
    };

    // a snackBar is like an alert window, but it closes by itself if the user does not do so.
    modalFw.snackBar = function (message, millisecs) {
        console.log("function modalFw.snackBar was called with message " + message);
        buildWindow(message, true);
        show(false); // no backdrop, user can keep working
        snackTimer = setTimeout(hide, millisecs);
    };

    modalFw.confirm = function (message, okFunction) {
        console.log("function modalFw.confirm was called with message " + message);
        buildWindow(message, false);

        var buttonArea = document.createElement("div");
        buttonArea.className = "buttonArea";
        modalWindow.appendChild(buttonArea);

        var okButton = document.createElement("input");
        okButton.type = "button";
        okButton.value = "OK";
        okButton.onclick = function () {
            hide();
            okFunction();
        };
        buttonArea.appendChild(okButton);

        var cancelButton = document.createElement("input");
        cancelButton.type = "button";
        cancelButton.value = "Cancel";
        cancelButton.onclick = hide;
        buttonArea.appendChild(cancelButton);

        show(true);
    };

}()); // the () invokes the IIFE