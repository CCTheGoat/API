/**
 * Main function to fetch weather data for Halmstad, Sweden
 * This is an asynchronous function that retrieves current weather conditions
 */
async function getWeatherData() {
    // Set coordinates for Halmstad, Sweden
    const lat = 56.67;  // Latitude
    const lon = 12.86;  // Longitude
   
    // Build the API URL with query parameters
    // - latitude & longitude: Location coordinates
    // - current: Which weather data points to fetch (temperature, weather code, wind speed)
    // - wind_speed_unit: Request wind speed in miles per hour
    // - temperature_unit: Request temperature in Fahrenheit
    // - timezone: Automatically detect timezone based on coordinates
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&wind_speed_unit=mph&temperature_unit=fahrenheit&timezone=auto`;

    try {
        // Make an HTTP request to the weather API
        const response = await fetch(url);
       
        // Check if the response was successful (status 200-299)
        // If not, throw an error to be caught below
        if (!response.ok) throw new Error("Could not reach weather service.");
       
        // Parse the JSON response from the API
        const data = await response.json();
       
        // Pass the current weather data to the rendering function
        // data.current contains: temperature_2m, weather_code, wind_speed_10m
        renderCurrent(data.current);
       
    } catch (err) {
        // If anything goes wrong (network error, API down, invalid data)
        // Log the error to the browser console for debugging
        console.error("Weather Error:", err);
       
        // Find the weather card element on the page
        const root = document.getElementById('current-weather-root');
       
        // If the element exists, display an error message to the user
        if (root) root.innerHTML = `<p class="text-danger p-3">Unable to load weather.</p>`;
    }
}


function renderCurrent(current) {
    // Find the HTML element where we'll display the weather
    const root = document.getElementById('current-weather-root');
   
    // Safety check: if the element doesn't exist, exit the function
    if (!root) return;

    // Get the appropriate weather icon emoji based on the weather code
    const icon = getWeatherIcon(current.weather_code);
   
    // Get the human-readable weather description
    const desc = getWeatherDesc(current.weather_code);

    // Build and insert the HTML for the weather display
    // Using template literals (backticks) to create multi-line HTML
    root.innerHTML = `
        <div class="p-3 text-center">
            <!-- Header text -->
            <h2 class="text-muted small text-uppercase fw-bold">Current Weather</h2>
           
            <!-- Temperature display - rounded to nearest whole number -->
            <div class="display-3 fw-bold text-primary">${Math.round(current.temperature_2m)}°F</div>
           
            <!-- Weather icon and description -->
            <div class="fs-4 mb-2">${icon} ${desc}</div>
           
            <!-- Wind speed badge -->
            <div class="badge bg-info text-dark">Wind: ${current.wind_speed_10m} mph</div>
        </div>
    `;
}

/**
 * Helper function to convert weather codes to emoji icons
 * Weather codes are standardized WMO (World Meteorological Organization) codes
 * @param {number} code - The WMO weather code from the API
 * @returns {string} - An emoji representing the weather condition
 */
function getWeatherIcon(code) {
    if (code === 0) return '☀️';        // Clear sky
    if (code <= 3) return '🌤️';        // Mainly clear, partly cloudy, or overcast
    if (code <= 48) return '🌫️';       // Fog or depositing rime fog
    if (code <= 67) return '🌧️';       // Rain (drizzle, rain, freezing rain)
    if (code <= 77) return '❄️';       // Snow (snow fall, snow grains)
    return '🌦️';                        // Default for any other conditions (rain showers, thunderstorms)
}

/**
 * Helper function to convert weather codes to text descriptions
 * @param {number} code - The WMO weather code from the API
 * @returns {string} - A human-readable description of the weather
 */
function getWeatherDesc(code) {
    // Object mapping weather codes to descriptions
    const descriptions = {
        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",
        45: "Foggy",
        48: "Rime Fog",
        51: "Light Drizzle",
        61: "Slight Rain"
    };
   
    // Return the description for this code, or "Variable" if code not found
    // The || operator provides a fallback value
    return descriptions[code] || "Variable";
}

/**
 * Event listener that waits for the HTML page to fully load
 * Once loaded, it automatically calls getHalmstadData() to fetch weather
 * This ensures the weather card element exists before we try to update it
 */
document.addEventListener('DOMContentLoaded', getWeatherData);