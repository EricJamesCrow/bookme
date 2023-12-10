// Utility function to decode time parameters
const decodeTimeParams = (params: string | null): string | null => {
    if (!params) return null;
    return decodeURIComponent(params);
};

// Utility function to update URL parameters
const updateURLParameter = (paramName: string, paramValue: string | null, url: URL) => {
    if (paramValue) {
        url.searchParams.set(paramName, paramValue);
    } else {
        url.searchParams.delete(paramName);
    }
    window.history.replaceState({}, '', url);
};

const parseDate = (dateStr: string | null, isMonth: boolean = false): Date | undefined => {
    if (!dateStr) return undefined;
    const parts = dateStr.split('-').map(Number);
    return isMonth ? new Date(parts[0], parts[1] - 1) : new Date(parts[0], parts[1] - 1, parts[2]);
};

const updateURLWithMonth = (monthDate: Date): void => {
    const monthString = `${monthDate.getFullYear()}-${(monthDate.getMonth() + 1).toString().padStart(2, '0')}`;
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.set('month', monthString);
    window.history.replaceState({}, '', newUrl.toString());
};


const getMonthFromURL = (): Date | undefined => {
    if (typeof window === 'undefined') {
        return new Date(); // Return a default date if not running in the browser
    }
    const searchParams = new URLSearchParams(window.location.search);
    const monthParam = searchParams.get('month');
    let monthDate: Date | undefined;

    if (monthParam) {
        // Parse the month from URL
        monthDate = parseDate(monthParam, true);
    } else {
        // Get the current date and update the URL
        monthDate = new Date();
        updateURLWithMonth(monthDate);
    }

    return monthDate;
};

const getDayFromURL = () => {
    if (typeof window === 'undefined') {
        return new Date(); // Return a default date if not running in the browser
    }
    const searchParams = new URLSearchParams(window.location.search);
    const dayParam = searchParams.get('day');
    return dayParam ? parseDate(dayParam) : undefined;
}

const getTimeFromURL = () => {
    if (typeof window === 'undefined') {
        return null; // Return a default date if not running in the browser
    }
    const searchParams = new URLSearchParams(window.location.search);
    const timeParam = searchParams.get('time');
    return decodeTimeParams(timeParam);
}

export { decodeTimeParams, updateURLParameter, parseDate, getMonthFromURL, getDayFromURL, getTimeFromURL };