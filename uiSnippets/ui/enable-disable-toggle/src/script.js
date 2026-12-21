        // Constants matching the React version
        const RIGHT_DEFAULT_COLOR = '#131314';
        const ACTIVE_COLOR = '#22c55e';

        // Select DOM elements
        const leftBox = document.getElementById('left-box');
        const rightBox = document.getElementById('right-box');

        // Handle Right Click (Enable/Turn Green)
        rightBox.addEventListener('click', () => {
            rightBox.style.backgroundColor = ACTIVE_COLOR;
        });

        // Handle Left Click (Reset/Disable)
        leftBox.addEventListener('click', () => {
            rightBox.style.backgroundColor = RIGHT_DEFAULT_COLOR;
        });