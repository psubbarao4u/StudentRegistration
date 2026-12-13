# Student Registration – User Guide

Welcome! This short guide explains each field in the registration form, what counts as a valid entry, and how features like "Dark Mode" and Google Address Autocomplete work.

The application is branded as **Geetanjali Students**. Use the Contact us link to send your name, email, optional phone number, and message. Contact submissions are saved in the MySQL `contact_messages` table.

## How to Use the Form
- Open `index.html` in your browser.
- Fill out all fields marked with * (required).
- Fix any red error messages shown under fields.
- Click "Register" to submit. This demo validates in the browser; it doesn’t send data to a server.
- Use the moon/sun button to toggle light/dark theme. Your choice is remembered for next time.

## Field-by-Field Help

### 1. First name *
- Enter at least 2 letters.
- Examples: “Priya”, “John”.

### 2. Last name *
- Enter at least 2 letters.
- Examples: “Kumar”, “Smith”.

### 3. Email *
- Must look like name@domain.com
- Example: “student@example.edu”

### 4. Phone (10 digits) *
- Enter exactly 10 digits (no spaces, no country code).
- Example: “4085551234”

### 5. Date of birth *
- Select your birth date.
- Must be at least 16 years old.

### 6. Gender *
- Choose one: Male, Female, Other.

### 7. Roll number (format SR-1234) *
- Must start with “SR-” followed by 4 digits.
- Example: “SR-0421”.

### 8. Course *
- Choose one course from the list.

### 9. Country *
- Pick your country. If you select “United States”, extra rules apply for address fields.

### 10. Password *
- At least 8 characters.
- Must include: one uppercase letter (A–Z), one lowercase letter (a–z), and one number (0–9).

### 11. Confirm password *
- Must exactly match your Password.

### 12. Profile photo (optional)
- Supported types: JPG, PNG, GIF, WebP.
- Max size: 2 MB.

### 13. Address (with Autocomplete)
- Start typing – suggestions will appear from Google Places (if the API is enabled).
- Choose the correct suggestion to auto-fill the formatted address.
- For US addresses, include a street number (e.g., “123 Main St”). Very short entries will be flagged.

### 14. City (auto-filled when possible)
- If you selected “United States”, City becomes required.
- It may be auto-filled when you pick a suggestion.

### 15. State / Province (auto-filled when possible)
- For the US, use the 2-letter state code (e.g., CA, NY). Required if Country is “United States”.
- May be auto-filled when you pick a suggestion.

### 16. Postal / ZIP Code (auto-filled when possible)
- For the US, valid formats: “12345” or “12345-6789”. Required if Country is “United States”.
- For other countries, a short postal code may be flagged as too short.

## Google Address Autocomplete (Places)
- The form can use Google Places Autocomplete to help you complete addresses, especially in the USA.
- If the country changes, results are biased to that country (e.g., US addresses when “United States” is selected).
- If the Google API isn’t loaded, the form still works—you can type your address manually.

### Enabling the API (for administrators)
- In `index.html`, a script tag loads the Google Maps JavaScript API with the Places library:
  ```html
  <script async defer src="https://maps.googleapis.com/maps/api/js?key=YOUR_GOOGLE_MAPS_API_KEY&libraries=places"></script>
  ```
- Replace `YOUR_GOOGLE_MAPS_API_KEY` with a valid key.
- In Google Cloud Console: enable “Maps JavaScript API” and “Places API” for your project and restrict the key to allowed referrers/APIs.

## Dark Mode
- Click the 🌙 (moon) or ☀️ (sun) button at the top right to toggle themes.
- Your theme preference is saved, so it persists across reloads.

## Troubleshooting
- "Please fix the errors above": Check red messages under fields and correct them.
- Address suggestions not showing: The Google API key might be missing or restricted. You can still enter the address manually.
- ZIP/state required: These are only mandatory when Country is “United States”.

## Privacy Note
- This demo validates on the client side and logs submitted values to the browser console for demonstration.
- Do not enter sensitive information unless you trust the environment.

If you need more help or want us to add new countries/courses, let us know.