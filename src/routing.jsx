import { useSyncExternalStore } from "react";

const LOCATION_CHANGE = "pixelaura:location-change";

function subscribe(callback) {
  window.addEventListener("popstate", callback);
  window.addEventListener(LOCATION_CHANGE, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(LOCATION_CHANGE, callback);
  };
}

function getPathname() {
  return window.location.pathname;
}

export function usePathname() {
  return useSyncExternalStore(subscribe, getPathname, () => "/");
}

export function navigate(to) {
  const destination = new URL(to, window.location.href);
  if (destination.origin !== window.location.origin) {
    window.location.assign(destination.href);
    return;
  }
  if (destination.pathname === window.location.pathname && destination.search === window.location.search) {
    if (destination.hash) window.location.hash = destination.hash;
    return;
  }
  window.history.pushState({}, "", destination.href);
  window.dispatchEvent(new Event(LOCATION_CHANGE));
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
}

export function RouteLink({ href, onClick, target, download, ...props }) {
  function handleClick(event) {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      target ||
      download ||
      !href ||
      href.startsWith("#")
    ) return;

    const destination = new URL(href, window.location.href);
    if (destination.origin !== window.location.origin) return;

    event.preventDefault();
    navigate(destination.href);
  }

  return <a href={href} onClick={handleClick} target={target} download={download} {...props} />;
}
