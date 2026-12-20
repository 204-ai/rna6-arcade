# Real or RNA VI? · Lisbon

Open index.html to play offline. The static site needs no dependencies, accounts, API or analytics. Select a result row to see the full framing.

## Daily Lisbon

Daily Lisbon draws the same six shots for everyone on a given Lisbon calendar day. The date comes from the device clock in the Europe/Lisbon time zone. Both modes open on Ponte 25 de Abril, then mix four other landmark pairs with one street shot. Each location appears once per game. Existing links keep their original sequence.

## Share a challenge

On supported phones, Challenge a friend opens the native share sheet. Copy link always copies the URL on a web host with the six image keys and each result in the fragment. Offline, Save playable challenge produces a single HTML file with the six shots and your results built in. Friends can open that file in a browser. Alternatively send the standalone HTML and the copied code. Select Enter challenge code on the title screen. Pass device starts the same six immediately. Compare points, with equal totals counting as ties. Best score uses browser storage when available. This is friendly competition. Anyone with the files can read the answers or modify scores.

## Add a location

1. Choose photographs cleared for public use and HUD-free RNA VI frames. Check for personal details and strip metadata. Keep the subject inside a centred 4 by 3 crop with at least 600 by 450 pixels.
2. Add a JPEG in images with an unused single lowercase letter or digit as its name. For example, images/6.jpg.
3. Add 6:[true,'Location','A short observation about this shot.'] to deck.js for a photograph or use false for an engine capture. Keep existing keys stable for shared links. Use plain text captions without HTML. Keep the overall deck balanced. Each six-shot draw is random without replacement.
4. Open index.html and check the new view. Run node package.mjs from this folder to make the optional single-file edition one directory above it.

## Hosting

The game runs at [RNA VI Arcade](https://204-ai.github.io/rna6-arcade/real/). The optional offline packager writes to the parent folder. Keep its generated file out of the web deployment.

## First edition

Real shots are Lisbon project field photographs from December 8 and 15. Engine views come from the Rua Maria Andrade street study. The full view displays the packaged JPEG at its original aspect ratio.

## Lisbon landmarks · Edition 02

Each matched answer shows a split view automatically. Drag across the image or focus the slider and use arrow keys. Select Photo or RNA VI for a single image, then select that label again to restore the split. Full view opens the uncropped comparison. Camera alignment is approximate. All eight game frames are from the v32 WebGPU study. The A Mata street reference stays private. Its game shot can appear in the street slot.

The following Wikimedia Commons photos are resized, recompressed and cropped for play under the linked licences. No endorsement is implied.

- [Empty Parque Eduardo VII during the COVID-19 lockdown, Lisbon, Portugal julesvernex2-2.jpg](https://commons.wikimedia.org/wiki/File:Empty_Parque_Eduardo_VII_during_the_COVID-19_lockdown,_Lisbon,_Portugal_julesvernex2-2.jpg) © Jules Verne Times Two, 29 April 2020 · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [Lisboa May 2013-12.jpg](https://commons.wikimedia.org/wiki/File:Lisboa_May_2013-12.jpg) © Alvesgaspar, 12 May 2013 · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- [25 De Abril Bridge (226290561).jpeg](https://commons.wikimedia.org/wiki/File:25_De_Abril_Bridge_(226290561).jpeg) © Mike, 27 August 2017 · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
- [Glass bridge of Fundação Champalimaud 15.jpg](https://commons.wikimedia.org/wiki/File:Glass_bridge_of_Funda%C3%A7%C3%A3o_Champalimaud_15.jpg) © Kent Wang, 19 January 2026 · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Lisbon at dusk (24691272410).jpg](https://commons.wikimedia.org/wiki/File:Lisbon_at_dusk_(24691272410).jpg) © Bosc d’Anjou, 7 February 2016 · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
- [Nave of Igreja do Convento do Carmo (Lisbon) 81.jpg](https://commons.wikimedia.org/wiki/File:Nave_of_Igreja_do_Convento_do_Carmo_(Lisbon)_81.jpg) © Kent Wang, 22 June 2026 · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Parlamento April 2009-1a.jpg](https://commons.wikimedia.org/wiki/File:Parlamento_April_2009-1a.jpg) © Alvesgaspar, April 2009 · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)

To add a pair, reserve two unused keys. The first is the photograph, the second is the engine capture. Add one entry to landmarks in deck.js, including author, original file, date, Commons page and licence. Keep the order stable within a daily edition. Check the framing in the 4 × 3 reveal and the full comparison.


## Arcade screen

The pixel skyline is drawn locally by skyline.js at title layout time. Keep that artwork distinct from the main game loading screen. The shared VI lettering and sunset colours carry the identity across. During each round the same centred crop moves from 12 × 9 to 1536 × 1152 over ten seconds. Each level doubles both dimensions so the grid stays fixed during the fade. The last two seconds are fully sharp.
