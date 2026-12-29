import React, { createRef } from "react";
import { ss } from "./Styles";
// import packageJson from "../../package.json";
import { clamp, cn, isTouchDevice } from "./Helper";

const DefaultClassName = "react-mobile-scrollbar";//packageJson.name;

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ScrollbarStyles {
    bar?: React.CSSProperties;
    track?: React.CSSProperties;
    thumb?: React.CSSProperties;
    thumbHover?: React.CSSProperties;
}

export interface ScrollbarAnimationOptions {
    /** 
     * ms to wait after mouse leave before fading out 
     * 
     * By default: 3000
     */
    fadeOutDelay?: number;
    /** 
     * css transition string for fade in 
     * 
     * By default: opacity 0.3s ease
     */
    fadeInTransition?: string;
    /** 
     * css transition string for fade out 
     * 
     * By default: opacity 0.6s ease
     */
    fadeOutTransition?: string;
}

export interface ReactMobileScrollbarProps {
    /**
     * Wrapper of the scrollable wrapper (with "scroll" keyword at the end of the element from DevTools)
     */
    scrollWrapperRef: React.RefObject<HTMLElement | null>;
    /**
     * Enable using this ReactMobileScrollbar
     */
    enabled?: boolean;
    /** 
     * enable vertical scrollbar (default: true) 
     */
    vertical?: boolean;
    /** 
     * enable horizontal scrollbar (default: true) 
     */
    horizontal?: boolean;
    /** custom styles */
    styles?: ScrollbarStyles;
    /** animation options */
    animation?: ScrollbarAnimationOptions;
    /** track width for vertical bar (default: 8px) */
    barSize?: number;
    /**
     * Auto hide the scrollbar
     */
    autoHide?: boolean;
    /**
     * Inset style of the track
     */
    trackInset?: number;
}

interface ReactMobileScrollbarState {
    // Vertical
    showVertical: boolean;
    thumbHeightRatio: number; // thumb height / track height
    thumbTopRatio: number; // thumb top / track height

    // Horizontal
    showHorizontal: boolean;
    thumbWidthRatio: number;
    thumbLeftRatio: number;

    // Visibility
    opacity: number;

    // Hover
    verticalThumbHovered: boolean;
    horizontalThumbHovered: boolean;
}


// ─── Component ───────────────────────────────────────────────────────────────

export class ReactMobileScrollbar extends React.Component<ReactMobileScrollbarProps, ReactMobileScrollbarState> {
    private uid = Math.random().toString(36).slice(2, 9);

    private thumbActiveClassName = "scrollbar-thumb-active";
    private isTrySetup = false;

    // defining static defaultProps or ReactMobileScrollbar.defaultProps with a matching key can cause TypeScript to infer that prop as optional at JSX call sites
    static defaultProps: Omit<ReactMobileScrollbarProps, "scrollWrapperRef"> = {
        enabled: true,
        vertical: true,
        horizontal: true,
        barSize: 8,
        autoHide: true,
        styles: {
            bar: {
                backgroundColor: "#cccccc30",
            },
            thumb: {
                backgroundColor: "#ccc",
            },
            thumbHover: { backgroundColor: "#888", },
        },
        animation: {
            fadeOutDelay: 3000,
            fadeInTransition: "opacity 0.3s ease",
            fadeOutTransition: "opacity 0.6s ease",
        },
    };

    // Refs
    private verticalTrackWrapperRef = createRef<HTMLDivElement>();
    private verticalTrackRef = createRef<HTMLDivElement>();
    private horizontalTrackWrapperRef = createRef<HTMLDivElement>();
    private horizontalTrackRef = createRef<HTMLDivElement>();
    private verticalThumbRef = createRef<HTMLDivElement>();
    private horizontalThumbRef = createRef<HTMLDivElement>();

    // Drag state
    private isDraggingVertical = false;
    private isDraggingHorizontal = false;
    private isHoveringContainer = false;
    private dragStartY = 0;
    private dragStartX = 0;
    private dragStartScrollTop = 0;
    private dragStartScrollLeft = 0;

    // Timers
    private fadeOutTimer: ReturnType<typeof setTimeout> | null = null;
    private resizeObserver: ResizeObserver | null = null;
    private mutationObserver: MutationObserver | null = null;

    // Touch device flag
    private isTouch = isTouchDevice();

    constructor(props: ReactMobileScrollbarProps) {
        super(props);
        this.state = {
            showVertical: false,
            showHorizontal: false,

            thumbHeightRatio: 0,
            thumbWidthRatio: 0,

            thumbTopRatio: 0,
            thumbLeftRatio: 0,

            opacity: props.autoHide ? 0 : 1,

            verticalThumbHovered: false,
            horizontalThumbHovered: false,
        };
        // let s = ss("111");
    }

    // ─── Native Scrollbar Hide/Restore ─────────────────────────────────────────

    private hideNativeScrollbar(parent: HTMLElement) {

        // Make parent scrollable but hide native scrollbar via CSS trick
        // We inject a style that hides scrollbars for this element specifically
        parent.setAttribute(`data-${DefaultClassName}`, this.uid);
        parent.classList.remove(`${DefaultClassName}-disabled`);
    }

    private restoreNativeScrollbar(parent: HTMLElement) {
        parent.removeAttribute(`data-${DefaultClassName}`);
        parent.classList.add(`${DefaultClassName}-disabled`);
    }

    // ─── Helpers ───────────────────────────────────────────────────────────────

    private getScrollWrapper(): HTMLElement | null {
        return this.props.scrollWrapperRef.current;
    }

    private recalculate = () => {
        const scrollWrapper = this.getScrollWrapper();
        if (!scrollWrapper) return;

        const {
            scrollHeight,
            clientHeight,
            scrollWidth,
            clientWidth,
            scrollTop,
            scrollLeft,
        } = scrollWrapper;

        const { vertical = true, horizontal = true } = this.props;

        // Vertical
        const showVertical = vertical && scrollHeight > clientHeight + 1;
        const thumbHeightRatio = showVertical
            ? Math.max(clientHeight / scrollHeight, 0.05)
            : 1;
        const scrollableVertical = scrollHeight - clientHeight;
        const thumbTopRatio =
            scrollableVertical > 0 ? scrollTop / scrollableVertical : 0;

        // Horizontal
        const showHorizontal = horizontal && scrollWidth > clientWidth + 1;
        const thumbWidthRatio = showHorizontal
            ? Math.max(clientWidth / scrollWidth, 0.05)
            : 1;
        const scrollableHorizontal = scrollWidth - clientWidth;
        const thumbLeftRatio =
            scrollableHorizontal > 0 ? scrollLeft / scrollableHorizontal : 0;

        // console.log("recalculate...");

        this.setState({
            showVertical,
            thumbHeightRatio,
            thumbTopRatio,
            showHorizontal,
            thumbWidthRatio,
            thumbLeftRatio,
        });
    };

    // ─── Scroll Handler ─────────────────────────────────────────────────────────

    private updateScroll = () => {
        const scrollWrapper = this.getScrollWrapper();
        if (!scrollWrapper) return;

        const {
            scrollHeight,
            clientHeight,
            scrollWidth,
            clientWidth,
            scrollTop,
            scrollLeft,
        } = scrollWrapper;

        const scrollableVertical = scrollHeight - clientHeight;
        const thumbTopRatio =
            scrollableVertical > 0 ? scrollTop / scrollableVertical : 0;

        const scrollableHorizontal = scrollWidth - clientWidth;
        const thumbLeftRatio =
            scrollableHorizontal > 0 ? scrollLeft / scrollableHorizontal : 0;

        this.setState({ thumbTopRatio, thumbLeftRatio });

        // console.log("updateScroll", thumbTopRatio, thumbLeftRatio);

        if (this.state.opacity === 0) {
            this.handleMouseEnterParent();
            this.handleMouseLeaveParent();
        }
    };

    // when wrapper is scrolling using wheel, don't let the updateScrollFromScrollbar to move by momentum
    private handleWrapperWheel = (_event: WheelEvent) => {
        this.isAnimating = false;
        // console.log("handleWrapperWheel");
    };

    // ─── Mutation Handler ───────────────────────────────────────────────────────

    private handleMutation = (mutations: MutationRecord[]) => {
        // Re-observe any new children
        const parent = this.getScrollWrapper();
        if (!parent) return;

        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (
                    node instanceof Element &&
                    node !== this.verticalTrackRef.current &&
                    node !== this.horizontalTrackRef.current
                ) {
                    this.resizeObserver?.observe(node);
                }
            });
        });

        this.recalculate();
    };

    // ─── Mouse Enter/Leave Parent ───────────────────────────────────────────────

    private handleMouseEnterParent = () => {
        // console.log("MouseEnterParent", new Date().toISOString());
        this.isHoveringContainer = true;
        if (this.props.autoHide) {
            if (this.fadeOutTimer) {
                clearTimeout(this.fadeOutTimer);
                this.fadeOutTimer = null;
            }

            if (this.state.opacity !== 1) this.setState({ opacity: 1 });
        }
    };

    private handleMouseLeaveParent = () => {
        // console.log("MouseLeaveParent", new Date().toISOString());
        this.isHoveringContainer = false;

        if (this.props.autoHide) {
            if (!this.isDraggingVertical && !this.isDraggingHorizontal) {
                const { animation } = this.props;
                const delay = animation?.fadeOutDelay ?? 3000;

                if (this.fadeOutTimer) clearTimeout(this.fadeOutTimer);
                this.fadeOutTimer = setTimeout(() => {
                    this.setState({ opacity: 0 });
                }, delay);
            }
        }
        else {
            if (this.state.opacity === 0) this.setState({ opacity: 1 });
            if (this.fadeOutTimer) {
                clearTimeout(this.fadeOutTimer);
                this.fadeOutTimer = null;
            }
        }
    };

    // when enter and keep hover on scrollbar, the handleMouseEnterParent and handleMouseLeaveParent will be called together, need to trigger EnterParent again
    private handleMouseEnterScrollbar = () => {
        // console.log("MouseEnterScrollbar", new Date().toISOString());
        this.handleMouseEnterParent();
    };

    private handleMouseLeaveScrollbar = () => {
        // console.log("MouseLeaveScrollbar", new Date().toISOString());
        this.handleMouseLeaveParent();
    };

    // ─── Track Click ────────────────────────────────────────────────────────────

    /**
     * Chrome behavior: clicking on the track scrolls by roughly one page
     * (clientHeight/clientWidth) toward the clicked position.
     */
    private handleVerticalWrapperMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
        // Prevent if clicking on thumb
        // console.log("VerticalWrapperClick", "isDragging", (this.isDraggingVertical || this.isDraggingHorizontal), e.target);
        if (e.target === this.verticalThumbRef.current) return;
        if (this.isDraggingVertical || this.isDraggingHorizontal) return;

        const parent = this.getScrollWrapper();
        const track = this.verticalTrackRef.current;
        if (!parent || !track) return;

        const trackRect = track.getBoundingClientRect();
        const clickRatio = (e.clientY - trackRect.top) / trackRect.height;

        const { scrollHeight, clientHeight, scrollTop } = parent;
        const targetScrollTop = clickRatio * (scrollHeight - clientHeight);

        // Scroll one page toward target (Chrome behavior)
        const pageSize = clientHeight;
        let newScrollTop: number;

        if (targetScrollTop > scrollTop) {
            newScrollTop = Math.min(scrollTop + pageSize, targetScrollTop);
        } else {
            newScrollTop = Math.max(scrollTop - pageSize, targetScrollTop);
        }

        parent.scrollTo({ top: newScrollTop, behavior: "smooth" });
    };

    private handleHorizontalWrapperMouseUp = (
        e: React.MouseEvent<HTMLDivElement>
    ) => {
        if (e.target === this.horizontalThumbRef.current) return;
        if (this.isDraggingVertical || this.isDraggingHorizontal) return;

        const parent = this.getScrollWrapper();
        const track = this.horizontalTrackRef.current;
        if (!parent || !track) return;

        const trackRect = track.getBoundingClientRect();
        const clickRatio = (e.clientX - trackRect.left) / trackRect.width;

        const { scrollWidth, clientWidth, scrollLeft } = parent;
        const targetScrollLeft = clickRatio * (scrollWidth - clientWidth);

        const pageSize = clientWidth;
        let newScrollLeft: number;

        if (targetScrollLeft > scrollLeft) {
            newScrollLeft = Math.min(scrollLeft + pageSize, targetScrollLeft);
        } else {
            newScrollLeft = Math.max(scrollLeft - pageSize, targetScrollLeft);
        }

        parent.scrollTo({ left: newScrollLeft, behavior: "smooth" });
    };

    // ─── Drag ───────────────────────────────────────────────────────────────────

    private handleVerticalThumbMouseDown = (
        e: React.MouseEvent<HTMLDivElement>
    ) => {
        e.preventDefault();
        e.stopPropagation();

        const parent = this.getScrollWrapper();
        if (!parent) return;

        this.isDraggingVertical = true;
        this.dragStartY = e.clientY;
        this.dragStartScrollTop = parent.scrollTop;

        document.body.classList.add(this.thumbActiveClassName);

        // Global mouse move/up for drag
        window.addEventListener("mousemove", this.handleWindowMouseMove);
        window.addEventListener("mouseup", this.handleWindowMouseUp);

        this.forceUpdate();
    };

    private handleHorizontalThumbMouseDown = (
        e: React.MouseEvent<HTMLDivElement>
    ) => {
        e.preventDefault();
        e.stopPropagation();

        const parent = this.getScrollWrapper();
        if (!parent) return;

        this.isDraggingHorizontal = true;
        this.dragStartX = e.clientX;
        this.dragStartScrollLeft = parent.scrollLeft;

        document.body.classList.add(this.thumbActiveClassName);

        // Global mouse move/up for drag
        window.addEventListener("mousemove", this.handleWindowMouseMove);
        window.addEventListener("mouseup", this.handleWindowMouseUp);

        this.forceUpdate();
    };

    private handleWindowMouseMove = (e: MouseEvent) => {
        const scrollWrapper = this.getScrollWrapper();
        if (!scrollWrapper) return;

        if (this.isDraggingVertical) {
            const track = this.verticalTrackRef.current;
            if (!track) return;

            const deltaY = e.clientY - this.dragStartY;
            const trackHeight = track.clientHeight;
            const { scrollHeight, clientHeight } = scrollWrapper;

            // Convert pixel delta in track space to scroll delta
            const scrollRatio = (scrollHeight - clientHeight) / (trackHeight * (1 - this.state.thumbHeightRatio));
            const newScrollTop = this.dragStartScrollTop + deltaY * scrollRatio;

            scrollWrapper.scrollTop = clamp(newScrollTop, 0, scrollHeight - clientHeight);
        }

        if (this.isDraggingHorizontal) {
            const track = this.horizontalTrackRef.current;
            if (!track) return;

            const deltaX = e.clientX - this.dragStartX;
            const trackWidth = track.clientWidth;
            const { scrollWidth, clientWidth } = scrollWrapper;

            const scrollRatio = (scrollWidth - clientWidth) / (trackWidth * (1 - this.state.thumbWidthRatio));
            const newScrollLeft = this.dragStartScrollLeft + deltaX * scrollRatio;

            scrollWrapper.scrollLeft = clamp(newScrollLeft, 0, scrollWidth - clientWidth);
        }
    };

    private handleWindowMouseUp = (e: MouseEvent) => {
        if (this.isDraggingVertical || this.isDraggingHorizontal) {
            // console.log("WindowMouseUp", e.target);

            this.isDraggingVertical = false;
            this.isDraggingHorizontal = false;
            document.body.classList.remove(this.thumbActiveClassName);

            window.removeEventListener("mousemove", this.handleWindowMouseMove);
            window.removeEventListener("mouseup", this.handleWindowMouseUp);

            this.forceUpdate();

            // if mouse is out of the container, trigger leave parent
            if (!this.isHoveringContainer) this.handleMouseLeaveParent();
        }
    };

    /**
     * when hover on scrollbar then use wheel to scroll, dispatch these scrolling to the scroll wrapper
     * 
     * Can't dispatch the wheel event to the target element to make it scroll.
     * The browser will not scroll the element.
     * For security and architectural reasons, browsers classify any event created via JavaScript as untrusted. The browser engine strictly enforces that only trusted events (those generated by actual physical hardware actions like a mouse wheel notch or trackpad swipe) are allowed to trigger default browser actions like layout scrolling.
     * 
     * Because the browser blocks synthetic scrolling, the standard workaround is to manually calculate the exact momentum and apply it using a frame loop (requestAnimationFrame), which mimics native scrolling behavior seamlessly.
     * 
     * @param event 
     */
    // private handleScrollbarWheel = (event: WheelEvent) => {
    //     // Prevent the hovered element (or window) from scrolling
    //     event.preventDefault();

    //     const scrollWrapper = this.getScrollWrapper();
    //     if (!scrollWrapper) {
    //         console.warn(this.defaultClassName + " couldn't find scroll wrapper element");
    //         return;
    //     }
    //     // Pass the scroll delta directly to the target element
    //     let resultTop = scrollWrapper.scrollTop + event.deltaY;
    //     let resultLeft = scrollWrapper.scrollLeft += event.deltaX;
    //     scrollWrapper.scrollTo({
    //         top: resultTop,
    //         left: resultLeft,
    //         behavior: "auto",   // if using smooth, and scroll wheel fast, content will scroll slowly
    //     });
    // };

    private targetScrollTop = 0;
    private targetScrollLeft = 0;
    private isAnimating = false;

    /**
     * calculate the exact momentum and apply it using a frame loop (requestAnimationFrame), which mimics native scrolling behavior seamlessly.
     * 
     * @returns 
     */
    private updateScrollFromScrollbar = () => {
        if (!this.isAnimating) return;
        const scrollWrapper = this.getScrollWrapper();
        if (!scrollWrapper) {
            console.warn(DefaultClassName + " couldn't find scroll wrapper element");
            return;
        }
        const currentTop = scrollWrapper.scrollTop;
        const currentLeft = scrollWrapper.scrollLeft;

        // Interpolation factor (easing): lower = smoother/slower, higher = faster/snappier
        const ease = 0.2;

        let nextTop = currentTop + (this.targetScrollTop - currentTop) * ease;
        let nextLeft = currentLeft + (this.targetScrollLeft - currentLeft) * ease;
        const diffTop = Math.abs(this.targetScrollTop - nextTop);
        const diffLeft = Math.abs(this.targetScrollLeft - nextLeft);
        const isDown = (this.targetScrollTop - currentTop) > 0;
        const isRight = (this.targetScrollLeft - currentLeft) > 0;

        nextTop = isDown ? Math.ceil(nextTop) : Math.floor(nextTop);
        scrollWrapper.scrollTop = nextTop;

        nextLeft = isRight ? Math.ceil(nextLeft) : Math.floor(nextLeft);
        scrollWrapper.scrollLeft = nextLeft;

        // console.warn("updateScrollFromScrollbar currentTop", currentTop, "targetTop", this.targetScrollTop, "nextTop", nextTop, "diffTop", diffTop);

        // Continue the animation loop until we reach the target position
        if (diffTop > 1 || diffLeft > 1) {
            requestAnimationFrame(this.updateScrollFromScrollbar);
        } else {
            this.isAnimating = false;
        }
    };

    /**
     * when hover on scrollbar then use wheel to scroll, dispatch these scrolling to the scroll wrapper
     * 
     * This is a workaround to manually calculate the exact momentum and apply it using a frame loop (requestAnimationFrame), which mimics native scrolling behavior seamlessly.
     * @param event 
     * @returns 
     */
    private handleScrollbarWheel2 = (event: WheelEvent) => {
        // Stop the source element (and page) from scrolling
        event.preventDefault();
        event.stopPropagation();


        const scrollWrapper = this.getScrollWrapper();
        if (!scrollWrapper) {
            console.warn(DefaultClassName + " couldn't find scroll wrapper element");
            return;
        }

        // If an animation wasn't running, sync to the element's current real position
        if (!this.isAnimating) {
            this.targetScrollTop = scrollWrapper.scrollTop;
            this.targetScrollLeft = scrollWrapper.scrollLeft;
        }

        // Accumulate the scroll delta
        this.targetScrollTop += event.deltaY;
        this.targetScrollLeft += event.deltaX;

        // Clamp the target scroll within valid boundaries
        const maxScrollTop = scrollWrapper.scrollHeight - scrollWrapper.clientHeight;
        const maxScrollLeft = scrollWrapper.scrollWidth - scrollWrapper.clientWidth;

        this.targetScrollTop = Math.max(0, Math.min(this.targetScrollTop, maxScrollTop));
        this.targetScrollLeft = Math.max(0, Math.min(this.targetScrollLeft, maxScrollLeft));

        // console.warn("handleScrollbarWheel2", this.targetScrollTop);

        // Kick off the animation loop if it isn't already running
        if (!this.isAnimating) {
            this.isAnimating = true;
            requestAnimationFrame(this.updateScrollFromScrollbar);
        }
    };

    // ─── Thumb Hover ────────────────────────────────────────────────────────────

    private handleVerticalThumbMouseEnter = () => {
        this.setState({ verticalThumbHovered: true });
    };

    private handleVerticalThumbMouseLeave = () => {
        this.setState({ verticalThumbHovered: false });
    };

    private handleHorizontalThumbMouseEnter = () => {
        this.setState({ horizontalThumbHovered: true });
    };

    private handleHorizontalThumbMouseLeave = () => {
        this.setState({ horizontalThumbHovered: false });
    };

    private setup() {
        const scrollWrapper = this.getScrollWrapper();

        if (!scrollWrapper) {
            console.warn(DefaultClassName + " couldn't find scroll wrapper element");
            return;
        }

        // ------------------- Events --------------------
        // Attach scroll listener
        // passive=ture, the callback fn promise to NOT call preventDefault
        scrollWrapper.addEventListener("wheel", this.handleWrapperWheel, { passive: true });
        scrollWrapper.addEventListener("scroll", this.updateScroll, { passive: true });

        // Mouse enter/leave on parent
        scrollWrapper.addEventListener("mouseenter", this.handleMouseEnterParent);
        scrollWrapper.addEventListener("mouseleave", this.handleMouseLeaveParent);

        // ResizeObserver for parent and content
        this.resizeObserver = new ResizeObserver(this.recalculate);
        this.resizeObserver.observe(scrollWrapper);

        // When scroll on scrollbar
        // Note: { passive: false } is required to allow event.preventDefault()
        this.verticalTrackWrapperRef.current?.addEventListener('wheel', this.handleScrollbarWheel2, { passive: false });
        this.verticalTrackWrapperRef.current?.addEventListener("mouseenter", this.handleMouseEnterScrollbar);
        this.verticalTrackWrapperRef.current?.addEventListener("mouseleave", this.handleMouseLeaveScrollbar);
        this.horizontalTrackWrapperRef.current?.addEventListener('wheel', this.handleScrollbarWheel2, { passive: false });
        this.horizontalTrackWrapperRef.current?.addEventListener("mouseenter", this.handleMouseEnterScrollbar);
        this.horizontalTrackWrapperRef.current?.addEventListener("mouseleave", this.handleMouseLeaveScrollbar);

        // ------------------- Observers --------------------
        // Observe children for content changes
        Array.from(scrollWrapper.children).forEach((child) => {
            if (child !== this.verticalTrackRef.current &&
                child !== this.horizontalTrackRef.current) {
                this.resizeObserver?.observe(child);
            }
        });

        // MutationObserver for DOM changes inside parent
        this.mutationObserver = new MutationObserver(this.handleMutation);
        this.mutationObserver.observe(scrollWrapper, {
            childList: true,
            subtree: true,
            characterData: true,
        });

        // ------------------- Actions --------------------
        // Hide native scrollbar
        this.hideNativeScrollbar(scrollWrapper);

        // Initial calculation
        this.recalculate();
    }

    private dispose() {
        const scrollWrapper = this.getScrollWrapper();

        if (scrollWrapper) {
            scrollWrapper.removeEventListener("wheel", this.handleWrapperWheel);
            scrollWrapper.removeEventListener("scroll", this.updateScroll);
            scrollWrapper.removeEventListener("mouseenter", this.handleMouseEnterParent);
            scrollWrapper.removeEventListener("mouseleave", this.handleMouseLeaveParent);
            this.restoreNativeScrollbar(scrollWrapper);
        }

        this.resizeObserver?.disconnect();
        this.mutationObserver?.disconnect();

        this.verticalTrackWrapperRef.current?.removeEventListener('wheel', this.handleScrollbarWheel2);
        this.verticalTrackWrapperRef.current?.removeEventListener('mouseenter', this.handleMouseEnterScrollbar);
        this.verticalTrackWrapperRef.current?.removeEventListener('mouseleave', this.handleMouseLeaveScrollbar);
        this.horizontalTrackWrapperRef.current?.removeEventListener('wheel', this.handleScrollbarWheel2);
        this.horizontalTrackWrapperRef.current?.removeEventListener('mouseenter', this.handleMouseEnterScrollbar);
        this.horizontalTrackWrapperRef.current?.removeEventListener('mouseleave', this.handleMouseLeaveScrollbar);

        if (this.fadeOutTimer) clearTimeout(this.fadeOutTimer);
    }

    // ─── Lifecycle ─────────────────────────────────────────────────────────────

    private trySetup() {
        if (this.isTrySetup) return;

        const scrollWrapper = this.getScrollWrapper();

        if (scrollWrapper) {
            if (this.isTouch) {
                this.restoreNativeScrollbar(scrollWrapper);

                // console.log(DefaultClassName + " is touch device");
                // Use native scrollbar on touch devices
            }
            else if (this.props.enabled) {
                this.setup();
            }

            this.isTrySetup = true;
        }
    }

    componentDidUpdate(prevProps: ReactMobileScrollbarProps) {
        // if still not yet tried to setup 
        this.trySetup();

        // If parentRef changed
        if (prevProps.scrollWrapperRef !== this.props.scrollWrapperRef) {
            this.recalculate();
        }

        if (prevProps.autoHide !== this.props.autoHide) {
            this.handleMouseLeaveParent();
        }

        if (prevProps.enabled !== this.props.enabled) {
            this.dispose();

            if (!this.isTouch && this.props.enabled)
                this.setup();
        }
        // wrapper mounted?
        else if (prevProps.scrollWrapperRef.current !== this.props.scrollWrapperRef.current) {
            this.dispose();

            if (!this.isTouch && this.props.enabled)
                this.setup();
        }
    }

    componentDidMount() {
        this.trySetup();
    }

    componentWillUnmount() {
        this.dispose();
    }

    // ─── Render ─────────────────────────────────────────────────────────────────

    render() {
        // Don't render on touch devices or disabled by user
        if (this.isTouch || !this.props.enabled) return null;

        const {
            styles,
            animation,
            barSize = 12,
            vertical = true,
            horizontal = true,
            trackInset = 0,
        } = this.props;

        const {
            showVertical,
            thumbHeightRatio,
            thumbTopRatio,
            showHorizontal,
            thumbWidthRatio,
            thumbLeftRatio,
            opacity,
            verticalThumbHovered,
            horizontalThumbHovered,
        } = this.state;

        const fadeInTransition =
            animation?.fadeInTransition ?? "opacity 0.3s ease";
        const fadeOutTransition =
            animation?.fadeOutTransition ?? "opacity 0.6s ease";

        const currentTransition =
            opacity === 1 ? fadeInTransition : fadeOutTransition;

        // ── Default styles ──

        // ── Merged styles ──

        const barStyle: React.CSSProperties = {
            ...(styles?.bar ?? {}),
        };

        const thumbBaseStyle: React.CSSProperties = {
            ...(styles?.thumb ?? {}),
        };

        const thumbHoverStyle: React.CSSProperties = {
            ...(styles?.thumbHover ?? {}),
        };

        // ── Visibility ──

        const containerStyle: React.CSSProperties = {
            opacity,
            transition: currentTransition,
            /* Accept clicks when showing */
            pointerEvents: opacity === 0 ? "none" : "auto",
        };

        // ── Vertical scrollbar ──

        const verticalBarStyle: React.CSSProperties = {
            width: `${barSize}px`,
            height: showHorizontal ? `calc(100% - ${barSize}px)` : "100%",
            display: showVertical && vertical ? "block" : "none",
            ...barStyle,
        };

        const thumbHeight = `${thumbHeightRatio * 100}%`;
        const thumbTop = `${thumbTopRatio * (100 - thumbHeightRatio * 100)}%`;

        const verticalThumbStyle: React.CSSProperties = {
            height: thumbHeight,
            top: thumbTop,
            ...((verticalThumbHovered || this.isDraggingVertical)
                ? { ...thumbBaseStyle, ...thumbHoverStyle }
                : thumbBaseStyle),
        };

        // ── Horizontal scrollbar ──

        const horizontalBarStyle: React.CSSProperties = {
            height: `${barSize}px`,
            width: showVertical ? `calc(100% - ${barSize}px)` : "100%",
            display: showHorizontal && horizontal ? "block" : "none",
            ...barStyle,
        };

        const thumbWidth = `${thumbWidthRatio * 100}%`;
        const thumbLeft = `${thumbLeftRatio * (100 - thumbWidthRatio * 100)}%`;

        const horizontalThumbStyle: React.CSSProperties = {
            width: thumbWidth,
            left: thumbLeft,
            boxSizing: "border-box",
            ...((horizontalThumbHovered || this.isDraggingHorizontal)
                ? { ...thumbBaseStyle, ...thumbHoverStyle }
                : thumbBaseStyle),
        };

        // console.log(`${DefaultClassName} render...`);

        return (
            <>
                {/* Vertical Scrollbar */}
                {vertical && (
                    <div
                        ref={this.verticalTrackWrapperRef}
                        className={cn(ss(DefaultClassName), ss("vertical"))}
                        style={{ ...containerStyle, ...verticalBarStyle }}
                        onMouseUp={this.handleVerticalWrapperMouseUp}
                    >
                        <div
                            ref={this.verticalTrackRef}
                            className={cn(ss(DefaultClassName + "-track"), ss("vertical"))}
                            style={{ position: "absolute", inset: trackInset + "px" }}
                        >
                            <div
                                ref={this.verticalThumbRef}
                                className={cn(ss(DefaultClassName + "-thumb"), ss("vertical"))}
                                style={verticalThumbStyle}
                                onMouseDown={this.handleVerticalThumbMouseDown}
                                onMouseEnter={this.handleVerticalThumbMouseEnter}
                                onMouseLeave={this.handleVerticalThumbMouseLeave}
                            />
                        </div>
                    </div>
                )}

                {/* Horizontal Scrollbar */}
                {horizontal && (
                    <div
                        ref={this.horizontalTrackWrapperRef}
                        className={cn(ss(DefaultClassName), ss("horizontal"))}
                        style={{ ...containerStyle, ...horizontalBarStyle }}
                        onMouseUp={this.handleHorizontalWrapperMouseUp}
                    >
                        <div
                            ref={this.horizontalTrackRef}
                            className={cn(ss(DefaultClassName + "-track"), ss("horizontal"))}
                            style={{ position: "absolute", inset: trackInset + "px" }}
                        >
                            <div
                                ref={this.horizontalThumbRef}
                                className={cn(ss(DefaultClassName + "-thumb"), ss("horizontal"))}
                                style={horizontalThumbStyle}
                                onMouseDown={this.handleHorizontalThumbMouseDown}
                                onMouseEnter={this.handleHorizontalThumbMouseEnter}
                                onMouseLeave={this.handleHorizontalThumbMouseLeave}
                            />
                        </div>
                    </div>
                )}
            </>
        );
    }
}

/**
 * Here inject a style that hides scrollbars for the container
 */
(function addHelperStyle() {
    const style = document.createElement("style");
    style.textContent = `
    @media (hover: hover) and (pointer: fine) {
        /* Traditional mouse/trackpad device */
        .${DefaultClassName}-scroll-container:not(.${DefaultClassName}-disabled),
        [data-${DefaultClassName}]  {
            scrollbar-width: none;
            -ms-overflow-style: none;
            overflow: auto !important;
        }
        .${DefaultClassName}-scroll-container:not(.${DefaultClassName}-disabled)::-webkit-scrollbar,
        [data-${DefaultClassName}]::-webkit-scrollbar {
            display: none;
        }
    }
    `;
    document.head.appendChild(style);
})();

