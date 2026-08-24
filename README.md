# प्रथम मौलिक तीज गीत प्रतियोगिता २०२६ — Photo Banner Website

This is the next-event version of the photo banner website.

## Exact image handling
- `image1` = visitor's uploaded photo.
- `image2` = supplied `Profile.png` overlay.
- `image2` is 2048×2048 and is drawn at exactly 2048×2048.
- The overlay is never cropped and never stretched.
- The final canvas is exactly 2048×2048 (1:1).
- Uploaded photo is clipped only to the circular photo area behind the overlay.

## Event details from supplied poster
- Date: 11 September 2026
- Time: 2:00 PM–9:00 PM
- Venue: Osaka Youth Center KOKOPLAZA
- Address: 1 Chome-13-13 Higashikanajima, Higashiyodogawa Ward, Osaka, 533-0033
- Participation: ¥5,000
- Registration deadline: 7 September 2026, 5:00 PM
- First prize: ¥77,777
- Second prize: ¥55,555
- Consolation prize: ¥22,222

## Run
Open `index.html`, or use:
`python -m http.server 8000`


### Photo placement update
The uploaded image is **not masked, clipped, or cropped**. The complete photo is fitted inside the photo area and remains behind the overlay. The black placeholder area in the overlay is transparent so the uploaded image can show through naturally.


### Mobile touch controls
- **1 finger drag:** move the uploaded photo
- **2 finger pinch:** zoom in/out
- **2 finger drag:** move the photo while zooming
- The overlay stays fixed and is never stretched or cropped.
