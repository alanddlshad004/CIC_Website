$(function () {
    "use strict";

    /*** Cache DOM Elements ***/
    const $header = $("header");
    const $menuHeader = $("#menu-header");
    const $body = $("body");
    const $navInner = $(".navinner");
    const $navToggle = $("#nav-toggle");
    const $navCtrl = $(".nav-ctrl");
    const $navMob = $(".nav-mob");
    const $window = $(window);

    /*** Variables ***/
    let lastScrollTop = 0;
    const headerHeight = $header.outerHeight();
    let isThrottling = false;

    /*** Throttle Scroll Function for Better Performance ***/
    const throttle = (callback, delay) => {
        if (isThrottling) return;
        isThrottling = true;
        setTimeout(() => {
            callback();
            isThrottling = false;
        }, delay);
    };

    /*** Scroll Event Handler ***/
    const onScroll = () => {
        const scrollTop = $window.scrollTop();

        // Add/Remove 'scrolldown' class
        if (scrollTop > headerHeight * 2 && scrollTop > lastScrollTop) {
            $header.addClass("scrolldown");
        } else if (scrollTop < lastScrollTop && scrollTop > headerHeight) {
            $header.removeClass("scrolldown");
        }

        // Add/Remove 'scrolled' class
        if (scrollTop >= headerHeight) {
            $header.addClass("scrolled");
        } else {
            $header.removeClass("scrolled");
        }

        lastScrollTop = scrollTop; // Update last scroll position
    };

    // Attach Scroll Event with Throttle
    $window.on("scroll", function () {
        throttle(onScroll, 10); // Throttle to 10ms for smooth performance
    });

    /*** Navbar Toggle Functionality ***/
    const toggleNavbar = () => {
        const menuOpenClass = "menuopen";
        $menuHeader.toggleClass("activemenu");
        $body.toggleClass(menuOpenClass);
        $navInner.toggleClass(menuOpenClass);
        $navToggle.toggleClass(menuOpenClass);
        $navMob.toggleClass("fadeInUp");

        // Accessibility improvement for keyboard focus
        if ($menuHeader.hasClass("activemenu")) {
            $menuHeader.attr("aria-hidden", "false");
        } else {
            $menuHeader.attr("aria-hidden", "true");
        }
    };

    // Click Event for Navigation Control
    $navCtrl.on("click", toggleNavbar);

    /*** Smooth Initialization ***/
    const init = () => {
        // Add initial aria-hidden attribute for accessibility
        $menuHeader.attr("aria-hidden", "true");
        console.log("Navbar script initialized successfully.");
    };

    init();
});
