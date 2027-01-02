export const releases = [
  {
    "version": "2.161.0",
    "build": 243,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Pagination",
        "summary": "total may be null or left out: the number of pages is not known. The part then shows the two arrows with the page in words between them, and hasNext says whether the next arrow can be pressed. The numbers appear when the total is given, and the page stays. New label page."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "DataTable",
        "summary": "total and totalPages may be null: not known yet, or their reading failed. The rows are shown all the same, the count line has a dash in the element the number takes later, and the table pages with the two arrows by hasNext. Before, the table needed a number and a host without one showed 0 or hid the pages."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "PageTabs",
        "summary": "countDigits keeps the room of a count from the start: every count is as wide as that many digits, and a count given as null holds its place without a fill until it comes, so a count that arrives late moves no tab. In both forms."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "VirtualList",
        "summary": "moved() carries the measured heights with their rows by key. After a new order, or a whole new list, a row of two lines is as high at its new index, so the first row in view and the chosen row are right at once. Before, the heights stayed at their old indexes and the view jumped until the rows above were measured again."
      }
    ]
  },
  {
    "version": "2.160.0",
    "build": 242,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "wizard",
        "component": "Wizard",
        "summary": "The body of a step scrolls, so it clips: it now has 12 of room on each side, inside the margin of the page, where it had 4. Before, the fill of a chosen row in a step was cut by 8 for an item list and by 4 for a plain column list. The column of the step stays where it was."
      },
      {
        "kind": "new",
        "page": "guide",
        "component": "Rules",
        "summary": "A row keeps its words on the line of its column and reaches out of it with its fill; every part that clips or scrolls gives it that room inside itself. ui-checks/row-room.mjs puts item lists, column lists, a tree, navigation rows, text buttons and choices into a page, a wizard, both panes of a list with a detail and a dialog, in Chrome, 320 and 640 wide, light and dark, points at every row, and fails when a fill is cut, has less than 8 to its content, or the words leave the line."
      }
    ]
  },
  {
    "version": "2.159.0",
    "build": 241,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "composer",
        "component": "AgentField",
        "summary": "The context is always the same button: the word, a bar, the percent and an arrow, as high as the model button, also without a reading (Context —), for local models and when there is no size to choose. The percent has a room of its own, so a reading that comes late moves nothing, and in a narrow field the word leaves first. Its menu always opens: the amounts in tokens with the bar, then the sizes with the current one ticked. With nothing to choose it shows context_note of the source, or says that the source sets the size itself (label contextFixed), and when another model has a larger context a row opens the models (labels contextByModel, chooseModel). Consumers: a fact that was a span with role img is now a button with a menu."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "foot: items that stay in view at the end while the others scroll, as Open a folder… under a long list. They are the last items for the keys, a search never hides or counts them, and a row the keys reach is shown whole above them. An item takes title, the whole of a label that may be cut, as a path. Both also in a submenu."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Tree",
        "summary": "The name keeps at least two fifths of its line: the words beside it give way too and are cut with an ellipsis. Before, the name shrank to nothing and the words beside it never did. The same for the time and counts of a tool row of Thread, the detail of a job in ResourceCards and the reading of CapacityCards."
      }
    ]
  },
  {
    "version": "2.158.0",
    "build": 240,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "ListDetail",
        "summary": "The list keeps room of its own: a chosen row is 12 from the line that divides it from the detail, its scroll bar included, and a row that reaches out of its column is no longer cut at the start. Before, the row touched the line. --ui-list-detail-gap sets another room at the line. Consumers: remove a gap of your own beside the line."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "RadioGroup",
        "summary": "A row of choices stays inside its column, with 12 of room beside the circle and at the end and 8 above and below, so a scrolling parent no longer cuts its fill and corners. The chosen row has the fill of the row under the pointer, and the focus ring is around the whole row. Consumers: the circle now stands 12 inside the column."
      },
      {
        "kind": "new",
        "page": "guide",
        "component": "Rules",
        "summary": "A coloured state never touches the edge of its column, a line or a clip. ui-checks/state-room.mjs measures every chosen row and button of the explorer in Chrome, light and dark, wide and narrow, and ui-checks/pane-gap.mjs the room between a pane and its dividing line in both directions."
      }
    ]
  },
  {
    "version": "2.157.0",
    "build": 239,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Search",
        "summary": "A text that is composed (Chinese, Japanese, Korean, a letter with its accent) is reported once, at its end, and nothing goes out on the way. The Enter that ends a composition does not submit, and a value of the host is not written into a text that is being composed. The same for the plain search field, the field of a menu, searchPicker and combobox, with composed of @remixxx/ui/composed."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "VirtualList",
        "summary": "A control inside a row that is drawn again keeps the focus: the same control of the same row, by its typed action or name, else by its place. New moved(indexOf) for another order of the rows: the first row in view stays with the part that was scrolled past, the active row is reported at its new index, and nothing jumps to the top."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "AgentField",
        "summary": "The note beside the default effort reads Default, with a capital, as every label that stands alone in a menu. A name the consumer gives is shown as it is given."
      }
    ]
  },
  {
    "version": "2.156.0",
    "build": 238,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "controls",
        "component": "ActionBar",
        "summary": "A button that starts to work keeps its width: the mark takes the place of its picture, or stands over its words, which keep their room unseen. A reason that appears moves neither the buttons nor their group. Before, the button grew by 20 px and the group moved."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "Rules",
        "summary": "The check that nothing drawn moves now covers the composer of a chat (a reply starts, a reply ends, Send held back), the line beside Send and the action bar: thirteen cases, all still."
      }
    ]
  },
  {
    "version": "2.155.0",
    "build": 237,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "A long detail or shortcut at the end of a row shortens first and is gone before the name loses a letter, so a name is never pushed away. With a search field a menu draws at most search.most items, 200 unless given, and says how many more there are; typing looks through all of them. A menu of fifty thousand items opens in 8 ms, not in 11 s. Consumers: a menu with search that must draw every item passes most: Infinity."
      },
      {
        "kind": "new",
        "page": "collections",
        "component": "pagedRows",
        "summary": "Rows in pieces of a hundred for virtualColumnList and virtualList, from @remixxx/ui/paged: an array as long as the whole, so the scroll bar is steady and nothing jumps when a piece arrives. need is the onRangeChange of the list, reset starts another order or filter and drops late answers, keep bounds the memory. Consumers: use it in place of an own paging."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "ColumnList,ItemList",
        "summary": "Parts that draw every row warn once on a development page above 500 rows and name the virtual part, with limits.rows of @remixxx/ui/many. navList and dataTable do the same, and navList takes any number of rows without an error."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Chart,AreaChart",
        "summary": "A line draws at most four points for each pixel of its width, peaks kept, and the table of a series longer than 500 is made when it is opened: fifty thousand points take 32 ms and 33 elements, not 103 ms and 150,040."
      },
      {
        "kind": "new",
        "page": "guide",
        "component": "Speed",
        "summary": "Rule: content in under 100 ms with any number of rows. ui-checks/speed.mjs measures the parts in Chrome with 100, 1,000 and 50,000 rows against speed-budget.json, and ui-speed.test.mjs holds the budgets that need no browser."
      }
    ]
  },
  {
    "version": "2.154.0",
    "build": 236,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "controls",
        "component": "FilterChoices",
        "summary": "In a bar its button keeps the room of the arrow, so the arrow no longer lies over the words."
      },
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Spinner",
        "summary": "decorative hides it from assistive technology beside words that already say what goes on, and role chooses status, img or none. Spinner and Loading of the React entry take decorative and role too."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Switch",
        "summary": "A disabled switch is as dim as every disabled control, .4 in place of .6."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "GroupedColumns,AreaChart",
        "summary": "legendInset false centres the legend over the plot, between the axes, and a band takes radius for its corners."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "StatTile",
        "summary": "quiet draws a value in words, as Not counted yet, in quiet type on the line of a figure, so the tiles of a row stay level."
      },
      {
        "kind": "updated",
        "page": "wizard",
        "component": "WelcomeActions",
        "summary": "The words of the main action keep their place when it starts to work: the ring takes no room and the arrow keeps its room unseen."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "ColumnList",
        "summary": "A compact row on its way is as high as a row, so nothing under the list moves when the rows arrive."
      },
      {
        "kind": "new",
        "page": "guide",
        "component": "Rules",
        "summary": "Nothing drawn moves for a loading sign or a late answer. ui-checks/no-shift.mjs puts parts through such a change in Chrome and fails on any layout shift."
      }
    ]
  },
  {
    "version": "2.153.0",
    "build": 235,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "wizard",
        "component": "WelcomeLayout",
        "summary": "back takes disabled: the way back keeps its place and its name while a step works, is said as unavailable and calls nothing."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Thread",
        "summary": "onCopy may answer with a promise: the button says Copied only after it gives true, and not at all on false or a failure."
      },
      {
        "kind": "new",
        "page": "controls",
        "component": "FilterChoices",
        "summary": "A filter with several choices at once, as the areas of a log: a button drawn as a select and a menu that stays open while items are checked, with All as its first item."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "LogList",
        "summary": "Two more levels: notice with the circled i, and fault with the stop sign and its text in the colour of danger. Both are said in words."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings",
        "summary": "New RXSettingInset for free content of a card; a FactList in it keeps label and value side by side and is no longer bent by the rule for the values of rows."
      }
    ]
  },
  {
    "version": "2.152.0",
    "build": 234,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "wizard",
        "component": "WelcomeLayout",
        "summary": "White words on the rose of Continue and of the current step now stand at 4.8 to 1 on a deeper fill (--ui-welcome-fill). New back: { label, onPress } puts the way to the step before above the heading."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "TabStrip",
        "summary": "A label that does not fit ends in three dots in place of a fade, and the close button has the height of its tab with the same disc of 20."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "RoutingCanvas",
        "summary": "In a row the destination and the small switch have the height of the row, 30, and the grip has the full colour of quiet words."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings",
        "summary": "An empty number field is at least 64 wide, and a switch that is on but disabled no longer carries the colour of action."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "FilesChanged",
        "summary": "The counts of added and removed lines reach 4.5 to 1: a deeper green in light, a lighter red in dark."
      }
    ]
  },
  {
    "version": "2.151.0",
    "build": 233,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Spinner",
        "summary": "Content that arrives where a waiting mark stood is seen and takes clicks in the same frame. The mark forms the icon over it, out of the flow where it stood, takes no click and no focus, and moves nothing when it goes; with reduced motion it is gone at once. Only an empty sign in its very place, such as the tick of a button, still waits for the icon. A waiting mark that replaces a seen one in the same part and the same turn goes on at once: no second delay and no empty moment between two signs."
      }
    ]
  },
  {
    "version": "2.150.0",
    "build": 232,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "GroupedColumns, AreaChart",
        "summary": "Time plots sit on the reference: labels under the plot 3 px higher, value labels 1 px further from the plot, short ticks (2.5k, 200k), a firmer baseline, round line ends, 4 px band corners and a legend that starts under the left edge of the plot. New options: formatTick, tickOffset, baselineColor, lineCap, legendInset, bands[].showLabel and overlayLine.symbol."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "partialMarker",
        "summary": "The line of the present moment is its own option in React and DOM charts: { at, label } places it at the exact moment and needs no partialIndex, false removes it and keeps the lighter column. No word is written unless a label is given."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Ring, Meter",
        "summary": "Ring draws a 6 px line 4 px inside its box with a 13 px percentage, and takes strokeWidth, inset and labelSize. Meter and meterBar take a height in px."
      }
    ]
  },
  {
    "version": "2.149.1",
    "build": 231,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "changelog",
        "component": "Release",
        "summary": "No change to the parts. The release check now gives the registry thirty minutes to serve a new version before it compares the package with the one on the site."
      }
    ]
  },
  {
    "version": "2.149.0",
    "build": 230,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Spinner",
        "summary": "The loading sign of a page or an area is 32 px and stands in the middle of its space: Loading in React, loading(label) in the plain form, or spinner({ label, area: true }). Rows on their way in an item list wait under the same 32 px mark. Beside words the mark stays small."
      }
    ]
  },
  {
    "version": "2.148.0",
    "build": 229,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "GroupedColumns",
        "summary": "GroupedColumns and DOM columns can stack series, overlay a comparison line, shade labeled ranges, mark a target and show the running interval. The cursor reads the total and annotations. The legend stands at the left edge of the plot with square marks."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "AreaChart",
        "summary": "AreaChart and Trend can show straight segments, gaps and a dashed partial reading. Daily and hourly charts keep the edge labels in view."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Ring",
        "summary": "Rings and gauges show unknown readings as short dashes. BarList and Distribution support a neutral tone."
      },
      {
        "kind": "new",
        "page": "icons",
        "component": "appIcon",
        "summary": "The app icon comes in three palettes of one drawing: Remixxx on white, Model on ink and Studio on rose. appIcon(app) returns the SVG file, and make-icons.sh takes the palette."
      }
    ]
  },
  {
    "version": "2.147.0",
    "build": 228,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "guide",
        "component": "Install",
        "summary": "Every install command names the package on the npm registry: npm install @remixxx/ui, pnpm add, yarn add, bun add. The archive of a version stays as a download for offline use."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Conversation thread",
        "summary": "A waiting message with nothing in it yet shows the loading mark by itself; pendingMark \"none\" leaves it out. onFollowChange tells when the thread starts or stops following its end, and whether the person or the program caused it."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "List and detail",
        "summary": "heading puts the host's own title or controls beside Back, on one line."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Form field",
        "summary": "autoCapitalize, autoCorrect and spellCheck tell the system what to do to typed words, in formField, ui.field and the React Field."
      },
      {
        "kind": "updated",
        "page": "wizard",
        "component": "Welcome",
        "summary": "brand.mark also takes an element, such as an animated mark; an address keeps working. showMark false on WelcomeActions leaves out the ring of a busy main action."
      },
      {
        "kind": "updated",
        "page": "runs",
        "component": "Step list",
        "summary": "showMark false leaves out the leading sign of every step."
      },
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Status block",
        "summary": "showMark false leaves out the leading sign."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Cluster canvas",
        "summary": "edgeRoute lets the host draw the path of a line from the boxes of the cards; a card holds content of the host; legend keeps the meaning of the lines at the foot of the canvas."
      }
    ]
  },
  {
    "version": "2.146.0",
    "build": 227,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Progress",
        "summary": "One loading sign: without a value no bar is drawn, the mark of the library waits in its place. The endless travelling bar is gone."
      },
      {
        "kind": "updated",
        "page": "wizard",
        "component": "Wizard",
        "summary": "A step that works without a measure shows the waiting mark in place of the bar; the step keeps its height."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "ItemList",
        "summary": "Rows on their way are one waiting mark in the middle of their place. Stand-in rows and the band of light are gone; rows already shown stay."
      },
      {
        "kind": "updated",
        "page": "runs",
        "component": "Skeleton",
        "summary": "Marked as not for Remixxx surfaces. No part of the library draws it by itself."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "Package",
        "summary": "Install by command with tabs for npm, pnpm, yarn and bun. Every shown example imports by package name; an import map serves pages without a build tool. Package fields for the npm registry."
      }
    ]
  },
  {
    "version": "2.145.0",
    "build": 226,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Spinner",
        "summary": "Faster, and it always ends as the icon before the content takes its place. The light goes round in 620 ms and the closing takes 400 ms: the lines run together and grow thick in the same movement, and the dot lands. A spinner appears as thin lines at work at once. Once it was seen, what takes its place waits for the closing and for the icon to stand (120 ms), then fades in (120 ms); content with something to press or to read aloud waits unseen and keeps focus and announcements. Work shorter than 300 ms shows no spinner and waits for nothing. A failure, a cancel and a hidden window show the result at once."
      },
      {
        "kind": "updated",
        "page": "icons",
        "component": "Mark",
        "summary": "A thicker x: the arms are as thick as the dot is wide (stroke 22, dot radius 11, ring 17.5 in a box of 128), with the same outer extent. Opening from the icon takes 200 ms. New: shape holds these measures and timing.fade the fade of what follows a mark."
      },
      {
        "kind": "updated",
        "page": "icons",
        "component": "Brand icon",
        "summary": "The favicon, the Apple touch icon, mark.svg, mark.png, the social picture and the files that make-icons.sh writes show the thicker mark."
      }
    ]
  },
  {
    "version": "2.144.0",
    "build": 225,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Spinner",
        "summary": "A spinner that was seen never leaves before the icon is formed. When a part swaps it for a result, the result counts at once and the mark finishes in its place: the rays gather into the x, the icon stands for a moment, then the glyph of the result shows. Work shorter than 300 ms shows no spinner. A failure, a cancel and a stop show no icon. Buttons, action bar, status block, step list, toast, tree, thread, search, confirm and the React Spinner do this by themselves."
      },
      {
        "kind": "updated",
        "page": "icons",
        "component": "Mark",
        "summary": "New: finished(el) and settle(el, 'done') give a promise for the moment the icon stands, finish(el, completed) ends a mark that a host removes by hand, and timing holds the shared delay and the moment of standing. A ref in a view may hand back what undoes it."
      },
      {
        "kind": "new",
        "page": "icons",
        "component": "Calligraphic mark",
        "summary": "The calligraphic x stays in the kit as a creative alternative: mark({ art: 'calligraphic', tone, shape }) draws every tone (ink, ivory, rose, mono, text colour) and shape (rounded, square, circle, maskable, alone) from one path, calligraphic() gives the SVG file, and the masters are in assets/mark/calligraphic. It is never the app icon or the spinner unless you choose it. New gallery page: Icons · alternative."
      },
      {
        "kind": "updated",
        "page": "icons",
        "component": "Brand icon",
        "summary": "The gallery and its pages show the new mark as the brand icon: favicon.svg, favicon.ico, apple-touch-icon.png, mark.png and mark.svg. make-icons.sh also makes the web files of the mark: favicon.svg, favicon.ico, 192 and 512 px, a square Apple touch icon and a maskable icon."
      }
    ]
  },
  {
    "version": "2.143.0",
    "build": 224,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Spinner",
        "summary": "The spinner is Mark at work: twelve thin rays with a light that walks around them, in the colour of the words around it. Same options, and a new state: done gathers the rays into the x for a spinner that stays. Every part that waits draws this one mark: busy buttons, menus, tabs, confirm, search, thread, toast, lists and trees. Small marks share one clock, and a mark out of sight or in a hidden page does no work."
      },
      {
        "kind": "updated",
        "page": "icons",
        "component": "Mark",
        "summary": "While it works, the three x stand as twelve thin rays and a light walks around them, as in the spinner of macOS, in steps below 32 px. When the work ends the rays gather, grow thick into the one x, and the dot lands. The gallery shows the brand icon and the spinner at ten sizes."
      }
    ]
  },
  {
    "version": "2.142.1",
    "build": 223,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "icons",
        "component": "Mark",
        "summary": "Mark has the shape of the Dock icon at every size: thicker arms, cut by a ring around a larger red dot. Its outer size stays the same."
      }
    ]
  },
  {
    "version": "2.142.0",
    "build": 222,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "new",
        "page": "icons",
        "component": "Mark",
        "summary": "Three layers open into twelve rays while work runs. The mark closes and the red dot lands when work ends. Intro and Done play once. Reduced motion uses a fade. A heavier cut keeps the mark clear at 16 px."
      }
    ]
  },
  {
    "version": "2.141.0",
    "build": 221,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Page",
        "summary": "A page with a width has one first row: title, tabs, period choice, badges and actions are all 32 high on the same centre, with 6 from the last row of the header to the content. Tools no longer drop to a second line at 800."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "FilterPills",
        "summary": "Filters now look as every other choice: the grey track and the chosen surface, in both themes, instead of a fill of ink. They still wrap."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "ListDetail",
        "summary": "The detail keeps the margin of the page on all four sides; the Back bar stands outside it and its button is 44 high."
      },
      {
        "kind": "updated",
        "page": "controls",
        "component": "Settings",
        "summary": "A page of settings with a width has the same first row of 32 and the same 6 to its content."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "check-combinations",
        "summary": "New rules header-row (one height and one centre in the first row of a header), detail-margin and filter-fill, which replaces pills-in-track."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Canvas and facts",
        "summary": "The summary of the cluster canvas and the action of a fact in a detail stay inside their rows, and the buttons of the routing trial field are as high as the field."
      }
    ]
  },
  {
    "version": "2.140.0",
    "build": 220,
    "date": "2027-01-02",
    "changes": [
      {
        "kind": "new",
        "page": "buttons",
        "component": "Rules for choosers",
        "summary": "One purpose for each chooser, and the wrong combinations no longer draw. Page tabs are free pills, or with look 'line' plain words on the line of the header with a line of 2 under the chosen one; the bar of a page draws that line itself and never under pills. See rules.html for each rule beside what not to do."
      },
      {
        "kind": "new",
        "page": "buttons",
        "component": "check-combinations",
        "summary": "checkCombinations(root) reads a drawn page and names what breaks a rule, warnCombinations() does it in development, and the command check-combinations fails a build where a host style sheet gives a chooser a radius or a line by hand. It also names a line that says the same words or the same percentage twice, as 'Not installed · Not installed.'"
      },
      {
        "kind": "new",
        "page": "buttons",
        "component": "FilterPills",
        "summary": "filterPills and FilterPills: the filters of a list as free pills with a line each, the chosen one filled. No track and no line under them."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Segmented",
        "summary": "track: true puts 2 to 5 choices of one view in a filled track. The radius of every track is now the radius of a choice plus the inset, computed from --ui-choice-radius and --ui-track-inset; segmentBar has the same option and its fill and pill tracks are computed the same way."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "PageTabs",
        "summary": "look: 'line' for words on the line of the header. Pills stay the default and never stand on a line. Count shows a number on a tab, zero included; disabled with reason says why a tab cannot be opened, in the compact menu too."
      },
      {
        "kind": "new",
        "page": "navigation",
        "component": "ListDetail",
        "summary": "listDetail: a list that narrows to 320 beside the detail of its chosen row, with no overlap and at most 160 ms, still with reduced motion. Under 900 wide the detail takes the whole place with Back. Escape closes and the list is where it was; the arrows report a step."
      },
      {
        "kind": "new",
        "page": "monitoring",
        "component": "ProviderRow",
        "summary": "providerRow and providerList: an agent or a provider in one row. Icon from the host in the colour of the text, name with a small tag, one more line cut at the end, state with a dot, one action of the same width in every row, and a menu. Work under way stands where the state was, with one percentage."
      },
      {
        "kind": "new",
        "page": "monitoring",
        "component": "TileCanvas",
        "summary": "tileCanvas: 2000 and more tiles on one indexed canvas, with a list for the keyboard and for assistive technology."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Page",
        "summary": "tabs puts the tabs of a page on the line of its title, with the commands at the right edge; variant 'canvas' lets a canvas reach the edges, and --ui-page-margin is the one margin of every page. No header draws a line under itself: only tabs with look 'line' do."
      }
    ]
  },
  {
    "version": "2.138.0",
    "build": 219,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Cluster canvas",
        "summary": "The canvas has the ground of the page instead of the sidebar grey, also in full screen."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Routing canvas",
        "summary": "The same page ground, and arrow heads and the spine line are mixed with it."
      }
    ]
  },
  {
    "version": "2.137.0",
    "build": 218,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Cluster canvas",
        "summary": "A Full screen button (F, Escape to leave) opens the canvas over the whole window without moving it in the page and puts back the zoom, position, selection and focus on exit. Fit has its own icon. onFullScreen reports the change."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Routing canvas",
        "summary": "The same Full screen button and F key. Escape closes an open panel first, then full screen. A window that changes size in full screen fits again until the view is moved."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "The menu surface is opaque, so content under an open menu no longer reads through it."
      }
    ]
  },
  {
    "version": "2.136.0",
    "build": 217,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Routing canvas",
        "summary": "An interactive canvas for the Auto router: kinds of work, difficulty, own rules, criteria in order, destinations, fallback and the answer, with lines that can be drawn, a step-by-step trial, presets and undo. A destination that leaves the Mac is never allowed by a line, a rule or a preset alone."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Cluster canvas",
        "summary": "Built on the canvas base it now shares with the routing canvas; look and behaviour are unchanged."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Agent field",
        "summary": "The source menu gains an Auto group with routing presets, search, Use for this project and Open routing canvas."
      }
    ]
  },
  {
    "version": "2.135.0",
    "build": 216,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "chat",
        "component": "Agent composer",
        "summary": "The context bar shows how much of the current conversation window is in use. When the host offers multiple sizes, open the bar to choose one. An unknown reading has a tooltip and no bar. The ring shows account usage. Agent names and their makers share the same text style."
      },
      {
        "kind": "new",
        "page": "icons",
        "component": "Agent glyphs",
        "icons": [
          "hexagonDot",
          "diamondDot"
        ],
        "summary": "Use hexagonDot or diamondDot as the glyph of an agent source."
      }
    ]
  },
  {
    "version": "2.134.0",
    "build": 215,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "new",
        "page": "chat",
        "component": "Agent composer",
        "summary": "agentComposer is a message field with the source of the answer beside it: a source button, a line of facts about the model where each fact opens its own menu or panel, a usage ring, and chips for attached files. The words of the line leave in a set order when the field narrows. sourceButton, factsLine, usageRing, usagePanel, meterRow, factRow and attachmentChip stand alone too; the React forms are in react-agent-field."
      },
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Cluster canvas",
        "summary": "clusterCanvas draws machines, their services and the links between them on a canvas that pans, zooms and fits, with details in a panel, a plan bar and actions on a node. Under 600 wide it is a list. Cards move with the pointer and with Option and the arrow keys, and the host keeps the layout. Nothing moves at rest."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "A menu item takes trailing, a separate action at the end of its row that Right reaches, and a group takes detail, muted text opposite its heading."
      },
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Tooltip",
        "summary": "A focus handed back by a popover that is still closing no longer raises an error."
      }
    ]
  },
  {
    "version": "2.133.0",
    "build": 214,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "new",
        "page": "controls",
        "component": "Zoom",
        "summary": "zoomState holds the size of the whole interface in steps from 80% to 150%: Command with +, = and - step it, Command with 0 puts 100% back, and at a last step nothing happens. Without a host the page is zoomed on its root and --ui-zoom says by how much; the host of an app passes apply and does it once, and sync takes over a size the host changed itself. zoomControl (ZoomControl in react-status) shows the size between a minus and a plus."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Page and item list",
        "summary": "page takes width: 'fill' keeps 24 at each side at every window width, and 'text' keeps the text and the forms 760 wide at the left with the room at the right. The measure is --ui-text-measure and the edge --ui-page-edge. Without width the page is as before."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings page",
        "summary": "settingsPage with spacing 'page' takes the same width. With it the page starts 24 from the left, is 760 wide and no longer centred, and its title, hint and button stand on the lines of the page header: title 24/28 at weight 510, hint 13/20."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Conversation thread",
        "summary": "The time at the end of a step ends on one line on every row. On a step that opens, the arrow stands right after the words."
      }
    ]
  },
  {
    "version": "2.132.0",
    "build": 213,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "ColumnList",
        "summary": "Four looks behind one option, `look`: plain (the default), framed, framed-strong and framed-header. Each is a set of settings that can be given one by one: framed, headFill, headStrong, nameStrong, density and meta with metaColumn. Changing the look keeps the rows, the chosen row, the order and what is open. A list with columns as wide as their cells no longer lets text leave a row when its page gets narrower."
      },
      {
        "kind": "new",
        "page": "collections",
        "component": "Table looks",
        "summary": "Table looks: the four looks side by side, when each fits, and a list whose settings can be switched."
      },
      {
        "kind": "updated",
        "page": "feedback",
        "component": "StatusBlock",
        "summary": "A compact block grows with its text when the page gets narrower, in WebKit too."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "CardGrid",
        "summary": "A row of cards is as tall as its tallest card after the page gets narrower, in WebKit too."
      },
      {
        "kind": "updated",
        "page": "controls",
        "component": "Notice",
        "summary": "Controls at the end of a note go under its words, on a line of their own, where the words would be left less than 160 wide."
      }
    ]
  },
  {
    "version": "2.131.0",
    "build": 211,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "controls",
        "component": "Notice",
        "summary": "`end` puts controls inside the note at the end of its row, as a Reconnect button and a cross; the words wrap beside them and the controls keep the first line."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "TabStrip",
        "summary": "A title that fits is shown whole: the fade at the end of a label is only for words that do not fit. Tabs have one width in whole pixels, so the lines between them are all as thick."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Thread",
        "summary": "Even rhythm: a footer with only words of the host stays in view, and the hidden row of buttons under an answer counts as room before the next message (50 instead of 74)."
      },
      {
        "kind": "updated",
        "page": "controls",
        "component": "Window",
        "summary": "With `--ui-zoom` set by a host that zooms the page, the first sign of the top row keeps its place beside the macOS window buttons."
      }
    ]
  },
  {
    "version": "2.130.0",
    "build": 210,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings rows",
        "summary": "A select or a number in a control bar inside a settings row keeps the height, corner and text size of the bar (28 in a small bar) instead of the compact 26 box."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Charts",
        "summary": "The cursor of a plot shows no outline after a press; the ring stays with the keyboard."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Preview",
        "summary": "The bar of a preview has one gap between all neighbours, and the address field is as high as the buttons beside it (28) instead of 32."
      }
    ]
  },
  {
    "version": "2.129.0",
    "build": 209,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Composer: a line beside Send",
        "summary": "composer: note, a short line beside Send such as why it is off. Send is described by it, setNote changes or removes it, and it is cut with an ellipsis where the row is narrow. Every button of the row of tools is as tall as Send. A notice inside a composer fills the line, with a sign of 16."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Thread: the line of its column",
        "summary": "thread: --ui-thread-inset sets the space at the sides of a thread narrower than its column, so a host can put the text on the line of its own column. A line alone under a reply, such as a duration, starts on the line of the text."
      }
    ]
  },
  {
    "version": "2.128.0",
    "build": 208,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings page: spacing page",
        "summary": "SettingsPage: spacing 'page', for a settings page inside the frame of an app. The sides and the space above the title are --ui-page-inset, which the frame sets (else the page inset of the theme); the title is that of a page header, 400 22px/27px, and the first block stands 22 under the head. The column keeps its width in the middle."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Page section: first under a page header",
        "summary": "PageSection: the first section after a page header has no space of its own above it, so it begins 22 under the header as every other first block does. The sections after it keep their 16."
      }
    ]
  },
  {
    "version": "2.127.0",
    "build": 207,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Column list: in a frame",
        "summary": "Column list in a frame: a row is filled from edge to edge and from rule to rule, with square corners; the frame cuts the first and the last row to its own corner. The rule between two rows keeps its place and the words stand in the middle. The chosen row has a stronger fill and a mark at its start, the row under the pointer a fainter fill, so the two differ without the colour too. Rounded fills stay for lists without a frame."
      }
    ]
  },
  {
    "version": "2.126.0",
    "build": 206,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "runs",
        "component": "logList",
        "summary": "Log list: the wrap option. With wrap a long line is shown whole, on as many rows as it needs, and its row grows; time, sign and part stay on the first line. Without it a line stays one row and ends in an ellipsis. The host owns it, for example with a toggle button Wrap lines."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "SettingsCard",
        "summary": "Settings card and setting row: a bare pre inside them wraps within the card (pre-wrap, breaks anywhere), is at most 22rem high and scrolls beyond that, in the code font and without margin. A long line no longer leaves the card or the window."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "statusPill",
        "summary": "Status pill: its words stay on one line and are never broken into letters in a narrow place."
      }
    ]
  },
  {
    "version": "2.125.0",
    "build": 205,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "new",
        "page": "monitoring",
        "component": "colorMark",
        "summary": "Colour mark: a round mark in a colour of the data, before the name of what has that colour (a workspace, a label, a series). colorMark(color, name, { size }) and ColorMark in @remixxx/ui/react. With a name it is an image with that name; without, it is hidden. 14 px, or 8 px with size small. Only a CSS colour is taken; anything else throws a RangeError."
      }
    ]
  },
  {
    "version": "2.124.0",
    "build": 204,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "panels",
        "component": "Surface",
        "summary": "A surface without a title, hint or actions keeps its content 12 px from the upper edge, the distance a heading has. Before, the content touched the edge."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "ResourceCards",
        "summary": "The cards have their own root class, ui-resources-card. Before they shared ui-resource with the resource card, whose frame and 480 px limit reached them when both style sheets were loaded."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "ItemList",
        "summary": "Table in a narrow place: a cell with nothing in it takes no place, the dot stands only between two cells that say something, and under a title with a mark the cells start where the title starts."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "StatTile",
        "summary": "A tile with a mark before it starts at the top as the others do, so the names in one row stand on one line however high the row is."
      },
      {
        "kind": "updated",
        "page": "code",
        "component": "CommandLine",
        "summary": "look: plain ends in an ellipsis where the place is too narrow, so a clipped value does not look whole. It still scrolls and copies whole."
      }
    ]
  },
  {
    "version": "2.123.0",
    "build": 203,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "dateRange",
        "summary": "Two fields over the calendar, First day and Last day, for a person who types: YYYY-MM-DD, or day, month and year in the order of the language, with a year of two or four figures. Return or leaving the field takes the day by the rules of the calendar (min, max, maxDays, first before last); a day that cannot be taken changes nothing, stays in the field and says why. New labels firstDayField, lastDayField, dateInvalid, lastBeforeFirst. fields: false leaves them out."
      }
    ]
  },
  {
    "version": "2.122.0",
    "build": 202,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "tabStrip",
        "summary": "In a row narrower than its one tab and the buttons beside it, the tab gives way instead of lying under them: it shrinks to the room there is (data-tight), and under 44px it goes to the list of More. The buttons always stay."
      },
      {
        "kind": "updated",
        "page": "colors",
        "component": "tokens",
        "summary": "--ui-tertiary is 63% of the ink on light surfaces (was 50%): sidebar section titles, counts and resting tabs now pass 4.5:1, also on a hovered row. Dark keeps the measured 50%."
      },
      {
        "kind": "updated",
        "page": "controls",
        "component": "CommandLine",
        "summary": "The text of a command line, a Tab stop because it scrolls, now has a role and a name: a read-only text box called as the part is."
      },
      {
        "kind": "updated",
        "page": "controls",
        "component": "bars",
        "summary": "One bar, one height: a page line, its actions or the head actions of a card are a 28px bar as soon as a field, a search or a select stands in them, so the field (32 alone) and the small buttons (24 alone) are equally high. A select among the tools of a composer has the button height."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "typedConfirmation",
        "summary": "onConfirm now gets what the person typed, exactly as written, before the field is emptied. A caller that needs the text (the name of what is deleted) no longer reads an empty field. Callers that take no argument are unchanged."
      }
    ]
  },
  {
    "version": "2.121.0",
    "build": 201,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Status strip",
        "summary": "Too narrow for all its parts, the strip no longer cuts their words. Whole parts give way in a set order, first their words and then the parts themselves; the words stay in the tooltip and the spoken name. The part at the far edge stays longest, then the first part, then a part that warns. New: keep on a part says how long it stays, and fitParts is the rule without a document."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings card",
        "summary": "Free content in an element with data-inset stands 8 apart in the sizes of a row: the usage bar is 16 high with each amount under its name, sentences are 12 without an inset of their own, and a status block says its headline in 13. A SettingsGroup placed in the card is a row of the card: a rule above it, its mark before the name and inside the card."
      }
    ]
  },
  {
    "version": "2.120.0",
    "build": 200,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Machine panel",
        "summary": "machinePanel draws what the app does and this Mac as in the panel under the icon of the menu bar: a card with a strip in its tone and one button, meter lines with the part of the app solid and other apps lighter, a legend and lines of plain words. React: MachinePanel."
      },
      {
        "kind": "new",
        "page": "controls",
        "component": "Size steps",
        "summary": "sizeSteps draws a few sizes of one thing as bars that grow, one chosen, as a radio group with arrow keys. React: SizeSteps."
      },
      {
        "kind": "new",
        "page": "colors",
        "component": "Meter tokens",
        "summary": "--rx-meter-size, --rx-meter-other and --rx-meter-track hold the height of a meter bar and the shares of its colour for other apps and for what is free. The machine footer and the machine panel use them."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings row",
        "summary": "In a stacked row the status or action at the end of the title line keeps its words whole; a long description beside it no longer breaks Default between two letters."
      }
    ]
  },
  {
    "version": "2.119.0",
    "build": 199,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings row",
        "summary": "A changed setting no longer has a blue outline around its control. Nothing coloured is drawn at rest; the row says it is changed with the action at its end, as Reset to. The row keeps its data-changed mark."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Status strip",
        "summary": "In a narrow window only the details of the parts give way, each with an ellipsis and the parts from the start first. The title of a part, its dot and its meter are no longer cut while there is room for them all. The example shows the strip at 430 wide."
      },
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Annotation editor",
        "summary": "In a place that is too low the note editor keeps its writing line and its buttons and only the style inspector scrolls. A host no longer has to restyle the editor for that."
      }
    ]
  },
  {
    "version": "2.118.0",
    "build": 198,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "runs",
        "component": "ReviewCard",
        "summary": "The summary of a review card keeps its own lines, breaks a long word and can be selected, so that what is approved can be read argument by argument. Past 12 lines it scrolls in place and takes focus, and the buttons stay in reach. The example shows an approval with five arguments, one of 1000 characters."
      }
    ]
  },
  {
    "version": "2.117.0",
    "build": 197,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Link lines",
        "summary": "linkLines lays out columns of things of the host and draws a line between each pair named in edges, as from who asks over a hub to the machine that answers. active makes a line heavier and coloured, dashed marks a way that is only possible. The lines are measured after a render and on a change of size and stand still. React: LinkLines in react-status."
      }
    ]
  },
  {
    "version": "2.116.0",
    "build": 196,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Capacity cards",
        "summary": "capacityCards shows what each of several things holds and how much of it is in use: one bar with the share of each in the whole, then a card for each with its name, its reading, its own bar, a few facts and an alert. onOpen makes the cards buttons. React: CapacityCards in react-status. Nothing moves."
      }
    ]
  },
  {
    "version": "2.115.0",
    "build": 195,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Annotation review",
        "summary": "A bare dialog that holds annotationReview no longer draws its cross, which lay on the title of the review. Cancel and Escape close it."
      }
    ]
  },
  {
    "version": "2.114.0",
    "build": 194,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "menus",
        "component": "Spotlight",
        "summary": "An item of spotlight can be shown without being chosen: disabled: true makes the arrows, Enter and the pointer pass the row, which is read out as unavailable. detail adds a second line under the label, such as an address and a reason, and badge a label at the end of the row, such as Unavailable, with an optional tone."
      }
    ]
  },
  {
    "version": "2.113.0",
    "build": 193,
    "date": "2027-01-01",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Pick list",
        "summary": "The frame of pickList takes the keyboard also when its rows have boxes, so that rows without a box after the last one, such as closing remarks, can be reached by scrolling with the keys."
      }
    ]
  },
  {
    "version": "2.112.0",
    "build": 192,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "updated",
        "page": "code",
        "component": "Terminal",
        "summary": "The cursor of the terminal no longer blinks without an end: it blinks for about twenty seconds after its last move, then stands still until it moves or the terminal gets the keyboard again. With this, no animation of the library is endless outside a waiting state."
      }
    ]
  },
  {
    "version": "2.111.0",
    "build": 191,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "collections",
        "component": "Pick list",
        "summary": "pickList (PickList in React) is a frame of rows to tick: each row has its words, small lines, rows of what goes with it and, where it has one, a small picture that onPicture asks for when its place comes into view, twenty at most at a time. A tick can be locked with its reason. The host owns the ticks; rows out of view cost nothing."
      },
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Confirm",
        "summary": "confirm gives a handle through onReady: while it is open the host can change what the action says and lock it with a reason (disabled, why), and the button keeps its place and its focus. ConfirmDialog takes disabled and why as props."
      }
    ]
  },
  {
    "version": "2.110.0",
    "build": 190,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Annotation",
        "summary": "annotationEditor takes canStyle: false where a note has no style to edit, such as a saved note whose element is no longer chosen. It then shows no Edit style button, no inspector and no reminder to check values."
      }
    ]
  },
  {
    "version": "2.109.0",
    "build": 189,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "Annotation",
        "summary": "annotationReview (AnnotationReview in React) is the question before anything is written, sent or removed: discard, delete one or all, use a new element, keep a style change with Save note, apply a local style with the lines of the change (given as lines, or as the two texts of the stylesheet, which changeLines compares), and send the numbered notes to Chat. The host shows it in a dialog and hears cancel, save or confirm."
      }
    ]
  },
  {
    "version": "2.108.0",
    "build": 188,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "collections",
        "component": "CardGrid",
        "summary": "cardGrid has the look 'panel': each card is a filled box with room inside, a heading for a name, and its actions always shown under the content."
      },
      {
        "kind": "updated",
        "page": "typography",
        "component": "Long words",
        "summary": "A region with data-text=\"wrap\" also breaks the long words of a setting, a message, a notice, a tile, a dialog and a status line."
      }
    ]
  },
  {
    "version": "2.107.0",
    "build": 187,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "WindowBody",
        "summary": "A docked window body leaves out its fine line, and the room kept for it, where it says data-line=\"none\": for a host whose window has no line around the page."
      }
    ]
  },
  {
    "version": "2.106.0",
    "build": 186,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "panels",
        "component": "Panel",
        "summary": "panel takes options: pad 'tight', 'even' or 'roomy' for room inside on all sides, and tone 'side' for the fill of the sidebar or 'warning' for a yellow tint and frame. In React and in HTML they are data-pad and data-tone on .r-panel."
      },
      {
        "kind": "new",
        "page": "feedback",
        "component": "Badge",
        "summary": "badge has the tone 'accent' for a role, the tone 'code' for a short code in spaced letters of one width with a frame, and plain: true for a badge without fill and padding that takes the letters and the colour of its place. Badge of React takes plain and wrap."
      },
      {
        "kind": "updated",
        "page": "controls",
        "component": "RXSettingsCard",
        "summary": "In a settings card of React, what is not a row stands on the line of the title with the same room at the end: the share slider, the resource cards, an element that says data-inset, and a plain box that holds the first two. Before, they touched the edge of the card."
      }
    ]
  },
  {
    "version": "2.105.0",
    "build": 185,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "Annotation",
        "summary": "Five parts for marking a page shown beside them: annotationBar for the session (select, hide, compare, undo, delete all, Send, Close), annotationEditor for the note of one element with its style, a picture and dictation, annotationInspector for six style values, annotationGrip to move a floating control by keys or by dragging, and annotationButton, a round sign with a name."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Resource cards",
        "summary": "A card without used, shared and total has no bar and says no numbers: only its rule, its reading and its sentence, for a resource that nobody measures."
      }
    ]
  },
  {
    "version": "2.104.0",
    "build": 184,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "controls",
        "component": "Share slider",
        "summary": "shareSlider: how much of a Mac other Macs may use, with the level in large digits, the name of its zone, a track of three zones with a tick at the recommended level and a button that takes it, and a line that says what happens to the value. onChange while it moves, onCommit at the release; Escape gives the level back."
      },
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Resource cards",
        "summary": "resourceCards: a card for each resource with a bar of the part in use, the part for other Macs and the limit as a mark, a legend, and the jobs that fit, each with a mark that is also said in words."
      },
      {
        "kind": "updated",
        "page": "wizard",
        "component": "Welcome layout",
        "summary": "The notes at the foot of the panel have no ground of their own and start on the edge of the title. Where a panel has a foot the lines of the ribbon fade out towards it, inside the drawing, so nothing looks like a box and the glow of the panel stays whole."
      }
    ]
  },
  {
    "version": "2.103.0",
    "build": 183,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Code view",
        "summary": "append(text) adds text to the end of the document: the last line grows and new lines follow, and no line above is split, coloured or drawn again. follow: 'end' keeps the last line in view without a mark until the reader moves up, and revealEnd() goes there. For code that is written letter by letter."
      }
    ]
  },
  {
    "version": "2.102.0",
    "build": 182,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Route flow",
        "summary": "The dashes stand still by default. They run only while the host says active, for a few seconds after each new pulse, while the part is in view; a page at rest costs nothing. active, pulse and rest are new; still keeps its meaning."
      },
      {
        "kind": "new",
        "page": "guide",
        "component": "Rest",
        "summary": "One rule for motion: nothing runs without an end at rest. rest.js pauses every animation of the library while the page is hidden, restAfter of @remixxx/ui/rest runs decoration only for a while after an arrival, and a test lists every endless animation with its state and reason; an undeclared one fails the suite."
      },
      {
        "kind": "updated",
        "page": "wizard",
        "component": "Welcome layout",
        "summary": "brand takes form: 'mark': the mark stands alone at the top of the panel, between 44 and 72 high with the window and 40 in a narrow one, on the edge of the title, with the name said and not written. remixxxMark of @remixxx/ui/welcome-mark is the Remixxx mark, cut to its drawing. The notes at the foot stand 14 apart on a ground of their own."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Dialog",
        "summary": "A row of buttons in a dialog goes on to a second row where it has no room; no button is cut at the edge of the dialog."
      }
    ]
  },
  {
    "version": "2.101.0",
    "build": 181,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "updated",
        "page": "guide",
        "component": "Long words",
        "summary": "One rule for long words: dialogs, notices, tiles, messages and setting labels break a word longer than its line, and a region that says data-text=\"wrap\" shows the names of its buttons, rows, badges and page titles in full on further lines."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Rows, badges and paths",
        "summary": "A navigation row and a badge can let their words go to further lines, and a path that is the first thing of a page can keep the room of the page around it."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Messages and logs",
        "summary": "The words of a message and of a log can be selected. A status line keeps the line breaks of its text, and a closed select cuts long words with an ellipsis."
      },
      {
        "kind": "updated",
        "page": "wizard",
        "component": "Check list",
        "summary": "A row of a check list can carry up to three small buttons, a state in a word in its tone, the step it is at while it works, and content of the host under it."
      },
      {
        "kind": "updated",
        "page": "wizard",
        "component": "Welcome",
        "summary": "A long line of the title goes to a second row and is never cut. In a narrow window that draws under the window buttons of macOS the band starts below their row. Around a welcome screen the docked window body draws no line in the colour of the page's theme."
      }
    ]
  },
  {
    "version": "2.100.0",
    "build": 180,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "menus",
        "component": "Action card",
        "summary": "A small card tied to the button that opened it: a title, a message, then rows to press with their signs, or the steps of what runs with a bar, the time and Stop. A press outside and Escape close it, and the focus goes back to the button."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialog",
        "summary": "A plain dialog closes on a press outside it only when the press also began there, so a drag that selects text and ends outside loses nothing."
      }
    ]
  },
  {
    "version": "2.99.0",
    "build": 179,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "updated",
        "page": "code",
        "component": "Diff",
        "summary": "A diff can show whole files: every unchanged line is loaded at once with the changes marked, and a switch in the header of a file turns it on and off."
      },
      {
        "kind": "updated",
        "page": "runs",
        "component": "Empty state",
        "summary": "A button under the words of an empty state keeps its height in a tall place."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialog",
        "summary": "A press outside a plain dialog closes it, as Escape does. data-keep leaves closing to its buttons."
      }
    ]
  },
  {
    "version": "2.98.0",
    "build": 178,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "wizard",
        "component": "Welcome",
        "summary": "The first screen of an app in two zones: a brand panel with a title, numbered steps and a ribbon, and a narrow column for the step. With it: a list of checks with commands to copy, cards to choose one of as radio buttons, and a wide main action with its error and a second action."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Window bar",
        "summary": "Measured in the window and set to the macOS app: the sign that hides the sidebar at 104, drawn at 20 so that it is as high as a window button, back and forward 39 apart at the far edge of the sidebar, and in full screen the row starts where the words of the sidebar start."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Route flow",
        "summary": "By keys the line of a route's card becomes the focus ring, so there is never a second contour around it."
      },
      {
        "kind": "updated",
        "page": "controls",
        "component": "Settings page and numbers",
        "summary": "The settings page of a window starts 28 higher, as measured against the macOS app: the title 18 under the bar. A number in a settings card is a compact box without the arrows of the browser."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Sparse lines",
        "summary": "sparseLines takes a title for a one-line header with the chosen sample at its far end, and can leave out the View data disclosure, as chart does."
      }
    ]
  },
  {
    "version": "2.97.0",
    "build": 177,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Button and badge",
        "summary": "A button can let long words go to further lines or keep one line with an ellipsis, in the DOM and in React. A badge can keep its words on one line."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Row and toolbar",
        "summary": "What stands at the end of a row can have the colour of a state, and a toolbar can ask for the hairline under it or leave it out."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Data table",
        "summary": "In React a table whose rows can be pressed can say what the press does, as a tooltip and for a screen reader."
      },
      {
        "kind": "updated",
        "page": "runs",
        "component": "Empty state",
        "summary": "An empty state can have several buttons under its words, in the middle, in the DOM and in React."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Window",
        "summary": "A window drawn on the material of macOS has no fill of its own when the host says data-vibrancy, unless less transparency is asked for."
      }
    ]
  },
  {
    "version": "2.96.0",
    "build": 176,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Window bar",
        "summary": "The signs beside the window buttons of macOS are drawn as high as a window button, on their line. The sign that hides the sidebar stands a step of 28 after the last window button, at 99; back and forward stand at the far edge of the sidebar and follow it, and beside that sign when the sidebar is hidden. In full screen the row starts at the edge of the content."
      },
      {
        "kind": "new",
        "page": "feedback",
        "component": "Notice strip",
        "summary": "One line under the bar of a window for what needs a look, with a sign in the colour of each tone. It is hidden while all is well."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Machine footer and route flow",
        "summary": "The machine footer keeps its place at the foot of a sidebar with a hairline over it. The value of a route stands on the card itself."
      }
    ]
  },
  {
    "version": "2.95.0",
    "build": 175,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar rows and sections",
        "summary": "A row can stand on the fill of a chosen row as the way back out of a list, and a section can be a quiet label 1 above its one row."
      },
      {
        "kind": "updated",
        "page": "controls",
        "component": "Settings page and page header",
        "summary": "A settings page can take the spacing of a settings window, with its title 17 under the bar. The React page header has a title in 22 and a quiet line in 10."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Segments",
        "summary": "With the accent tone the group of segments stands on one capsule."
      },
      {
        "kind": "new",
        "page": "icons",
        "component": "Icons",
        "summary": "The base set has an antenna, a crossed wrench and screwdriver and the message with text, so the small parts can draw them."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Focus ring",
        "summary": "The focus ring has one rule for the whole library: no part draws a ring after a press of the pointer, also when the focus returns to what opened a dialog, a menu or a panel, and Escape leaves none behind. By keys there is one contour, inside parts that have a line of their own. Fields a person types into keep their ring."
      },
      {
        "kind": "updated",
        "page": "controls",
        "component": "Setting row",
        "summary": "In React a row can keep its control at the top beside a label of several lines, and a status can carry a green, yellow or red sign."
      }
    ]
  },
  {
    "version": "2.94.0",
    "build": 174,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Chart",
        "summary": "A chart can take a set height, leave out the View data disclosure where the page shows the figures elsewhere, and show its name as a one-line header with the chosen point at the far end."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "Documentation",
        "summary": "The library and its gallery are in English only. README.ro.md is no longer part of the package and the agent examples have no language switch. The examples keep the way to add a language."
      }
    ]
  },
  {
    "version": "2.93.0",
    "build": 173,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "guide",
        "component": "Pictures of the pages",
        "summary": "A picture of each of the 24 pages of the explorer, taken from the published 2.92.0 in the dark theme, with a record of their digests in captures.json."
      }
    ]
  },
  {
    "version": "2.92.0",
    "build": 172,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "updated",
        "page": "controls",
        "component": "Settings card",
        "summary": "In React the settings card has the measures of the macOS app: a field-coloured card with a hairline, a header of 38, rows with 13 at the sides, small buttons of 24, value boxes as wide as their words and blue links at the end of a row."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Segments",
        "summary": "Segments and page tabs can show the chosen one in the colour of the main button."
      },
      {
        "kind": "new",
        "page": "guide",
        "component": "Romanian documentation",
        "summary": "README.ro.md describes every page of the explorer and every part in Romanian."
      }
    ]
  },
  {
    "version": "2.91.0",
    "build": 171,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "updated",
        "page": "settings",
        "component": "Number and range fields",
        "summary": "A number field can show its unit after the number in the same box, and a range can show it in its readout, as 25 s and 100%."
      },
      {
        "kind": "updated",
        "page": "controls",
        "component": "Segments",
        "summary": "In React a segment can show its icon alone and keep its name and tooltip."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Setting row",
        "summary": "In React the action of a stacked row stands on the line of its title, at the far end."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Navigation section",
        "summary": "A section can show its chevron while open, pointing down."
      }
    ]
  },
  {
    "version": "2.90.0",
    "build": 170,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Route flow",
        "summary": "Where the work of one source goes: a source box, a curve to each route as wide as its share, and a row per route with its amount and what comes out. The dashes rest under reduced motion."
      }
    ]
  },
  {
    "version": "2.89.0",
    "build": 169,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "feedback",
        "component": "Insight card",
        "summary": "One finding of a page on a dark picture card: a cyan line, the headline, a line of detail and a single white button. Navy in the light and the dark theme."
      }
    ]
  },
  {
    "version": "2.88.0",
    "build": 168,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Metric tiles",
        "summary": "A few figures of a page as tiles, one of them chosen for the graph under them. Each tile is a button with a coloured dot, its name, the figure and a quiet note."
      }
    ]
  },
  {
    "version": "2.87.0",
    "build": 167,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Machine footer",
        "summary": "This Mac at the foot of a sidebar: a row with its state and name that opens its meters, and a slider in green, yellow and red for how much of the Mac is shared. Nothing is saved until the release."
      }
    ]
  },
  {
    "version": "2.86.0",
    "build": 166,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "navigation",
        "component": "Search button",
        "summary": "The look of a search field in the bar of a window, with its words and its key. A press opens the search of the host, and a compact form shows the sign alone."
      }
    ]
  },
  {
    "version": "2.85.0",
    "build": 165,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "updated",
        "page": "guide",
        "component": "Colour tokens",
        "summary": "The shared colours match the macOS app in light and dark: green, caution, links, the main button and hairlines. Every ink for words keeps a contrast of 4.5 on the page, the sidebar and panels."
      }
    ]
  },
  {
    "version": "2.84.0",
    "build": 164,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Status strip",
        "summary": "One line at the lower edge of a window with the state of its parts: a dot, the name, an optional bar and a few words. Each part opens its page, and Memory stands at the far edge."
      },
      {
        "kind": "new",
        "page": "guide",
        "component": "Colour tokens",
        "summary": "The frame colours of the macOS app have names: --rx-dim, --rx-nav, --rx-rule, --rx-green, --rx-warning, --rx-share-stop, --rx-ram, --rx-cpu and --rx-gpu."
      }
    ]
  },
  {
    "version": "2.83.0",
    "build": 163,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "new",
        "page": "feedback",
        "component": "Command line",
        "summary": "One short command or value in the code font with a Copy button that says Copied. The host can copy through its own clipboard, and a plain form fits a build number in a sentence."
      }
    ]
  },
  {
    "version": "2.82.0",
    "build": 162,
    "date": "2026-12-31",
    "changes": [
      {
        "kind": "updated",
        "page": "runs",
        "component": "Activity list",
        "summary": "An entry can have small buttons at the end of its row, such as a red one that retires or revokes. Rows without buttons are unchanged."
      }
    ]
  },
  {
    "version": "2.81.0",
    "build": 161,
    "date": "2026-12-30",
    "changes": [
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Statistics layout",
        "summary": "Group StatTile figures in a responsive stack with headings and notes. The Macs example shows four resource readings and eight work statistics in both DOM and React."
      }
    ]
  },
  {
    "version": "2.80.0",
    "build": 160,
    "date": "2026-12-30",
    "changes": [
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Code view",
        "summary": "CodeView and codeView now report manual vertical scrolling through onManualScroll. Pause following when the reader drags the scrollbar. Calling revealLine or reflowing the file keeps following active."
      }
    ]
  },
  {
    "version": "2.79.2",
    "build": 159,
    "date": "2026-12-30",
    "changes": [
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "TabStrip",
        "summary": "Click a draggable tab to select it on release. Drag it without opening it, press Escape to cancel, or drop on the tab row to reorder. Pane edges remain available for drops."
      }
    ]
  },
  {
    "version": "2.79.1",
    "build": 158,
    "date": "2026-12-30",
    "changes": [
      {
        "component": "BrandMark",
        "page": "icons",
        "kind": "updated",
        "summary": "Split the image and fallback selectors so browsers can match each class directly. Both layers keep the same position and style priority."
      }
    ]
  },
  {
    "version": "2.79.0",
    "build": 157,
    "date": "2026-12-30",
    "changes": [
      {
        "component": "Timeline",
        "page": "monitoring",
        "kind": "new",
        "summary": "Compare overlapping intervals and point events on a shared time scale in web and React views. Each row exposes its start, category and duration as text."
      }
    ]
  },
  {
    "version": "2.77.0",
    "build": 155,
    "date": "2026-12-29",
    "changes": [
      {
        "kind": "new",
        "page": "icons",
        "component": "BrandMark",
        "summary": "Show a complete logo on a white or teal square. A kit icon takes its place until the image loads or if it is missing."
      },
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "Four panels",
        "summary": "Resize four panes, arrange them for a wide space or keep their tabs in one pane on a small screen. Return to the saved layout without losing the split sizes."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Diff",
        "summary": "Follow a line in the new file, pause when you scroll away and resume on request. The view keeps your keyboard focus."
      }
    ]
  },
  {
    "version": "2.76.1",
    "build": 154,
    "date": "2026-12-28",
    "changes": [
      {
        "kind": "updated",
        "page": "guide",
        "component": "Library package",
        "summary": "Install the standalone web package from a local archive and explore the public module index."
      }
    ]
  },
  {
    "version": "2.76.0",
    "build": 153,
    "date": "2026-12-27",
    "changes": [
      {
        "kind": "updated",
        "page": "code",
        "component": "Code block",
        "summary": "Examples show their language and highlight code. Copy keeps the exact source, including indentation and blank lines."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "React examples",
        "summary": "Read TSX examples alongside JavaScript and inspect code on demand."
      },
      {
        "kind": "updated",
        "page": "workspace",
        "component": "Source files",
        "summary": "Source views and changes keep their syntax and distinguish additions from removals."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "Explorer",
        "summary": "The transparent Remixxx symbol keeps its red center on light and dark surfaces."
      }
    ]
  },
  {
    "version": "2.75.0",
    "build": 152,
    "date": "2026-12-26",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Slider",
        "summary": "A press or a tap on the thumb that does not move it no longer changes the value. Some older WebKit versions set the thumb under the pointer, so a stored 12 could become 10 by a click. A press on the track still jumps there."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Range slider",
        "summary": "A press or a tap on a thumb that does not move it no longer changes the value."
      },
      {
        "kind": "updated",
        "component": "Menu",
        "page": "menus",
        "summary": "Menus keep 7 pixels from the window edge and 5 from their anchor. The search icon keeps its space when the field opens."
      },
      {
        "kind": "updated",
        "component": "Button",
        "page": "buttons",
        "summary": "A host class can hide a button at narrow widths. The hidden attribute also hides it."
      },
      {
        "kind": "updated",
        "component": "File drop",
        "page": "forms",
        "summary": "Use onText to receive pasted or dropped text without displaying it in the drop area."
      },
      {
        "kind": "updated",
        "component": "Notice and callout",
        "page": "feedback",
        "summary": "Include links and other elements in the message."
      },
      {
        "kind": "updated",
        "component": "Settings",
        "page": "panels",
        "summary": "A folding heading shows focus around its label. A loading line can stand in for the first row."
      },
      {
        "kind": "updated",
        "component": "Dialog",
        "page": "panels",
        "summary": "The close button uses the color set by the host and stays visible over pictures."
      },
      {
        "kind": "updated",
        "component": "Select",
        "page": "controls",
        "summary": "List controls use a consistent arrow that keeps its size when opened."
      },
      {
        "kind": "updated",
        "component": "Page",
        "page": "navigation",
        "summary": "The empty state sits in the middle of the page."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "Measurements",
        "summary": "The dated 2.4.3 comparison is available from Get started and Search. It no longer appears in the sidebar."
      }
    ]
  },
  {
    "version": "2.74.1",
    "build": 151,
    "date": "2026-12-25",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Slider",
        "summary": "A stored value that lies between two steps, such as 12 with step 5, is now shown, read out and sent as it is, and it changes only when you move it. From such a value an arrow goes to the next step that way. A max that is not a step can now be reached and is shown: 100 with step 30 reads 100, not 90. step 'any' shows 2.37 as 2.37. For a host or server that checks steps: onChange can now give a max that is no step."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Range slider",
        "summary": "Moving one thumb no longer rewrites the other end: a value between two steps keeps its exact number until you move that thumb. A max that is not a step can now be reached. The end you do not move comes back exactly as you gave it, also outside min and max or in a reversed pair; onChange can now give a max that is no step."
      }
    ]
  },
  {
    "version": "2.74.0",
    "build": 150,
    "date": "2026-12-25",
    "changes": [
      {
        "kind": "new",
        "page": "icons",
        "component": "Icons",
        "summary": "New signs: folderPlus, chats, window and pulseWindow; duoIcon has the eraser with a dot. Trash, panelLeft, panelRight, copy, check, file, fileSearch, notebook, reply, vibrate, puzzle and atPlugin are drawn at their measured size, one or two pixels from before. fileCode and panelRightClosed share these shapes and change with them."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Button",
        "summary": "after also takes a sign of your own, a node. The button then keeps the box of a command, without the room of a dropdown. The React Button takes it too. The chevron after a label is a little larger in the same room, so no width changes. shape: 'box' gives a button the usual corner where its place makes it a pill, as a small button with an icon at the end of a dialog. Also in React. Without it nothing changes."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialog",
        "summary": "In WebKit the focus returns to the button that opened a dialog with the mouse, so the keys go on from there. Before, they started at the top of the page. Also for drawers, sheets, confirmations and the command menu. The parts of a gallery and of a form are nearer to the measured ones: the tabs and the main button of a gallery have labels of 13 px, a box with a long text has a corner of 12 px and a fainter line, and the field of 48 px in a form keeps its grey edge while it has the focus. With more contrast or forced colours the blue edge stays."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "marks: 'chosen' keeps room for a check mark only in the row that shows one, so a menu is as wide as its longest row. With labels: 'medium' the room is 24.57 instead of 22. hintSize: 'roomy' is for a few choices with a sentence each: rows of 56 px, an icon of 20 px and 8 px around them. The other sizes of a hint are unchanged. The title of a group is 26.3125 px high and its word stands half a pixel higher, so the rows under it stand on the measured lines. The plus and minus of a stepper are smaller."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Navigation",
        "summary": "The status of a row also takes the name of a sign and draws it at the measured size: clock at 14. A node still works as before."
      },
      {
        "kind": "updated",
        "page": "composer",
        "component": "Message field",
        "summary": "The plus that adds files is one step smaller; its button keeps its size."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Thread",
        "summary": "The buttons over a picture or a diagram rest unseen until the pointer or the focus is on it, and stay visible on touch. In a chat the room round a block of code follows the steps of the text."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Settings row",
        "summary": "New option state: { label, tone } sets a dot before the description, and the label is the word a screen reader says. Without a hint the label is the description. Pass null to take it away. A row with a state is .73 higher than one with a description alone."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Settings page",
        "summary": "Three places meet the measured lines. In a well button, the quieter words given with detail stand 1 further from the value, so the button is 1 wider. In Chrome the words of a switch beside the page title stand half a point lower. With spacing close, a section heading without a hint stands half a point lower in its 32. A long text on a page stands 12.25 in at its sides. A box for text has a weight of 430 and shows its example words in the grey of the library, no longer in that of the browser."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Settings group",
        "summary": "Rows under a folding heading start .75 lower, so their buttons, signs and checkboxes meet the measured lines. The group is .17 lower in height, so what follows it stands that much higher."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Settings intro",
        "summary": "A text right after an intro starts .57 lower."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Time picker",
        "summary": "The times in the open list are cut 6 px inside its edge, at the top and at the bottom. In a form dialog, in the dark look, the open list takes its ground from --ui-menu-solid, no longer from --ui-menu-surface, so a colour of your own belongs in the first."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Directory prompts",
        "summary": "Each example prompt is as wide as its words, 494 px at most, and stands in the middle. Its words have a weight of 430."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Card grid",
        "summary": "The box of the picture has a corner of 20 px."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Item list",
        "summary": "In a narrow window the words of a table's row stand 1 px higher; the rows and their lines stay where they were."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Sort list",
        "summary": "No error is thrown when the host takes the list away right after a row was moved with the keys."
      }
    ]
  },
  {
    "version": "2.73.0",
    "build": 149,
    "date": "2026-12-25",
    "changes": [
      {
        "kind": "new",
        "page": "icons",
        "component": "Icons",
        "summary": "New signs: thumbs, atPlugin, notebook, fileZip, record, sort, reply, facePlus, filePlus, vibrate, book, shieldLock, keyLock, clipboard, puzzle, anchor, driveRemote, monitorDots, windowPlus, messageText, cubes, egg, laptopRemote. Bell, paperclip and pin are drawn again at the measured size, and the clock has its hands as measured. duoIcon (also DuoIcon in React) draws a sign in two colours: diffTile in the colours of removed and added, panelLeftDot with a dot in the accent colour."
      },
      {
        "kind": "updated",
        "page": "typography",
        "component": "Colours",
        "summary": "In dark, eleven colours read from a wide-gamut screen are now the same colours in sRGB: words in a code card, the effort level and its slider, the red of a removing button and of a destructive button in a dialog, the success badge and the dot of the search palette. Card, command, tab, table and panel lines are quieter in dark; with more contrast asked for they are as strong as before."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Button",
        "summary": "In dark the primary action colour is #2c67c5, the same as the send button. A solid button lets a little of the ground through while its menu is open. A large tinted button has the measured sign and end, and a button in a well the measured fill while its menu is open."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialog",
        "summary": "A dialog in the middle is centred by its grid alone, so it may stand up to half a point from where it stood; a translate of the host is free again. In dark an outlined button in the foot has a faint fill and a fainter line."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "Rows and group titles have the measured heights, so a long menu is no longer half a point too short. An item without an icon can keep the room of one with `indent`. The search field of a picker on a page is solid, so nothing shows through it. A menu with ground: 'solid' takes its line from --ui-menu-solid-shadow instead of --ui-menu-shadow. Known: in a form dialog the rows under a group title may stand half a point low; the next version cures it."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Time picker",
        "summary": "A list opened while its dialog is still opening ends at its field. The chosen time stands at the same height in every engine. In the row of a form dialog its open list is solid in dark."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Form field",
        "summary": "In dark the placeholder is the tertiary ink instead of the darker grey of the browser."
      },
      {
        "kind": "updated",
        "page": "composer",
        "component": "Message field",
        "summary": "Quieter headings and details in the menus of the field in dark; with more contrast asked for they are as strong as before. A colour the host sets for this text wins. With more contrast asked for, the quiet detail text of its lists is stronger."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Markdown",
        "summary": "Columns of a document table are as wide as measured and never narrower than their longest word; beside a very long word the table scrolls. In a table of a file the space after a word must fit too, so lines break where they were measured."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Navigation",
        "summary": "In dark a quiet row of a small list beside a page is quieter. The rows of the search palette have quieter hints."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Launcher page",
        "summary": "The page at the top keeps its field, and a height of the host counts. The buttons at the end of a tab strip stand half a point lower, and capsules over a file start and end where they were measured."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Settings section",
        "summary": "A heading with a hint takes 54, as measured; it was a fiftieth of a point too short. What stands below it moves down by that much, so a line there may shift by half a point. The large heading and the form with title and rows stay as they are."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Settings text",
        "summary": "A paragraph after rows (tone body) stands a third of a point lower, and what follows it a fifth higher, so the rows under it meet their measured lines. Two opening texts in a row have lines of 24 and one line between them."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Settings table",
        "summary": "The head of a framed table has weight 500, like the head of a table without a frame. Its words are about 1.7 % wider; look at narrow columns."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Settings page",
        "summary": "A button after the opening text stands 40 under it, as a group of its own; it was 32. After two opening texts in a row nothing changes. A page with spacing: 'close' that does not begin with a directory head has its own distances again: 24 between sections and lower headings (wrong since 2.72.5). A directory head passed as header or in a wrapper does not count."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Filter chips",
        "summary": "Chips on a settings page have weight 430 and a padding of 8. Their type still comes from --ui-control-text."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Button",
        "summary": "On a settings page a button with tone well and no arrow has the box and the sign of every other button there: 4 less at each side. Use it for a command that sets a value, such as adding a shortcut. A button with only an icon keeps its square."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Preferences",
        "summary": "The dark theme tiles in Appearance have the measured fill, and a fainter ring when not chosen; with more contrast asked for the ring stays strong."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Page tabs",
        "summary": "Tabs beside the title of a settings page are a switch with its measured width: 65/7 of space at each side of a word, 1 between two, weight 430. With two short words it is about 3 wider. Tabs in a bar stay as they are."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Text editor",
        "summary": "The plain editor that fills a settings page has lines of 24, not 20. Where a browser cannot fit the field to its text, the same number of rows is taller."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Title bar",
        "summary": "The title bar of a thread ends 6 before a docked summary, and still 8 beside any other pane."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Path",
        "summary": "A step with the text … is 24 wide, stands on the line of the names and never folds."
      }
    ]
  },
  {
    "version": "2.72.8",
    "build": 148,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "chat",
        "component": "Message field",
        "summary": "promptBox: canSend: false holds Send back while there is text, for example when no model is chosen. Enter and a press on Send do nothing then; Stop and an open list work as before. Change it with update({ canSend })."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialog",
        "summary": "In WebKit Tab no longer stops on the dialog itself, nor on a confirmation, date range, drawer, search dialog or command palette. In a dialog with only text, Page Up, Page Down, Home, End and the arrows scroll it from the title and the buttons. The title has no focus ring. The first dialog that opens on a page causes one more blur and focus event."
      }
    ]
  },
  {
    "version": "2.72.7",
    "build": 147,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "NavList",
        "summary": "navList takes options before its rows. rows: 'tall' is the form of a list in a page, such as pages and files that open: rows of at least 44 px with 2 px between them, and the icon, the second line and the end in the muted colour. The name and the second line each stay on one line and end in an ellipsis. place: 'page' gives the rows a fill under the pointer; leave it out inside a second sidebar. Your own --ui-row on the list does not reach a tall row, whose 44 px are set on the row. A navList inside a tall list, a Show more row and the line of an empty list keep the form of a sidebar. The list draws no line beside it, unless data-line names one. You may drop your own height, padding, gap, colours and hover rule for such a list."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "NavSection",
        "summary": "navSection takes rows: 'tall' and place: 'page' too, for a list in a page with a title. rows: 'small' is unchanged."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "NavRow",
        "summary": "more: 'end' puts an arrow at the end of a row, after a time, a number or a mark. The end is never cut, and the arrow turns round in right to left. more: true is unchanged."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings page",
        "summary": "The text under the intro of a page has lines of 20 px and stands 18 px below it, so a page with a longer text there gets a few pixels taller."
      },
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Dialog",
        "summary": "In a dialog with a long text the space from a heading to its text is as measured. The heading that opens the text stands about 1 px lower."
      }
    ]
  },
  {
    "version": "2.72.6",
    "build": 146,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "chat",
        "component": "Thread",
        "summary": "The fades over a conversation are the exact ground of the page, seen through a mask. They no longer tint the text or the ground beside them."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Directory",
        "summary": "The page of one entry fades out under its top edge. The title of a list and the words of its tabs stand as measured, tabs are 4 px apart, and a button with a sign only is quiet in the head of a list too."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings page",
        "summary": "In a fact list the line belongs to the row above it. The line under a title in closer rows of a close page has its measured height."
      },
      {
        "kind": "updated",
        "page": "icons",
        "component": "Avatar",
        "summary": "An avatar can show an icon on a quiet disc, for a row that adds something."
      }
    ]
  },
  {
    "version": "2.72.5",
    "build": 145,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "chat",
        "component": "Markdown",
        "summary": "A table that fits has no fade. A wider one fades over 96 px while more columns follow, on the left in right-to-left text; an engine without scroll timelines keeps a short fade on every table. Headings and table heads have weight 600, a quote 400, and links in the look of a chat 500."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Sort list",
        "summary": "look: 'tiles' shows the items as tiles beside each other, to customize the page of a new tab. They are dragged both ways, and the handle also takes Arrow Left and Right."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings page",
        "summary": "With spacing: 'close' sections stand 22 px apart, rows are 68 high and headings lower, so rows and gaps move by 1 to 3 px. A section under a directory head starts 22 px below it. rows: 'compact' set for the whole page works there too."
      }
    ]
  },
  {
    "version": "2.72.4",
    "build": 144,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "chat",
        "component": "Thread",
        "summary": "The time beside the buttons under the last message comes with the pointer or the focus, as under older messages. On touch it shows with the buttons, and without buttons it stays."
      },
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Skeleton",
        "summary": "layout: 'cards', 'tiles' or 'grid' draws blocks in place of bars, for a page of cards, small tiles or a year by days."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Item list",
        "summary": "A row whose menu is open keeps only that button while the pointer is elsewhere. The other controls come back with the pointer."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar",
        "summary": "The chosen row has its exact dark colour."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings page",
        "summary": "The fade under tabs and search fields that stay in view keeps the exact colour of the page."
      }
    ]
  },
  {
    "version": "2.72.3",
    "build": 143,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Pagination",
        "summary": "With more than seven pages all seven places are always taken, as in 1 2 3 4 5 … 30, so the dots stand as close as the numbers and Next stays under the pointer. Up to seven pages each have a button."
      }
    ]
  },
  {
    "version": "2.72.2",
    "build": 142,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings page",
        "summary": "Section headings, the text of framed tables and what follows a title stand on their measured line, less than a pixel from before. An h2 or h4 placed directly in a section now takes the look of its h3 heading. Heights stay as they were."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Settings header",
        "summary": "A page of the trail takes href and is then a real link. Without it the page stays a button that calls onTrail."
      }
    ]
  },
  {
    "version": "2.72.1",
    "build": 141,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "A long note goes on to the next line, and the menu is placed again when it changes. A submenu takes maxHeight."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialog",
        "summary": "A dialog whose cover is still a waiting picture keeps the plain Close button over it."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Thread",
        "summary": "The text of a command has its exact dark colour, and the token --ui-command-ink sets it. More contrast raises the text, the prompt and the line below."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Shade picker",
        "summary": "It keeps its hue on black and grey when the app hands the colour back late."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Colour picker",
        "summary": "A chosen compact swatch shows its mark and the focus ring together."
      }
    ]
  },
  {
    "version": "2.72.0",
    "build": 140,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "chat",
        "component": "Thread",
        "summary": "Lines of steps in a row stand closer, an open group at the end of a message adds no space, and the bar beside pictures has the right length."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Markdown",
        "summary": "A line with code in it is as high as the lines around it."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Pane group",
        "summary": "A pressed button in the bar of a pane is round, and its dark fill follows the colours of the app. The token --ui-bar-pressed sets it."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Summary",
        "summary": "Small rows and the heads of sections have their exact spacing."
      },
      {
        "kind": "updated",
        "page": "icons",
        "component": "Icons",
        "summary": "New: images, condense, checklist, route and corners."
      }
    ]
  },
  {
    "version": "2.71.0",
    "build": 139,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "new",
        "page": "forms",
        "component": "Shade picker",
        "summary": "Any colour from an area and a hue bar, by pointer, touch and keys. It stands in a popover."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Slider",
        "summary": "vertical: the track upright, the lowest value at the bottom."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Colour picker",
        "summary": "Compact swatches in one line, and a colour wheel as the first mark with custom."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Segment bar",
        "summary": "pill: a floating pill of icons for the tools of a surface."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialog",
        "summary": "surface 'bare': no heading to see and no room around the content; the title still names it. The message field in a dialog's bar has its measured dark colour."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Item list",
        "summary": "A band of light crosses rows that are on their way. It stands still with reduced motion."
      },
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Notice",
        "summary": "The box of a plain warning has its measured dark colour."
      },
      {
        "kind": "updated",
        "page": "icons",
        "component": "Icons",
        "summary": "New: penStroke, shapes and eraser."
      }
    ]
  },
  {
    "version": "2.70.4",
    "build": 138,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "panels",
        "component": "Popover",
        "summary": "An open popover is placed again when its size, the place of its button or the window changes, so content that arrives later no longer leaves the window. A place that a host sets itself is replaced then."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Settings header",
        "summary": "In a window of 768 px and less, the bar of a page no longer ends 8 px past the window."
      }
    ]
  },
  {
    "version": "2.70.3",
    "build": 137,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "composer",
        "component": "Composer",
        "summary": "Its corners are 2 px smaller than those of other surfaces, as measured, and still follow a host's own --ui-surface-radius."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Path",
        "summary": "In forced colours a step reads as a link: underlined, without an outline that crowds its text. The outline shows under the pointer, with the focus and while its menu is open."
      }
    ]
  },
  {
    "version": "2.70.2",
    "build": 136,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "In dark, the line around a menu is a little clearer, as measured."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Card",
        "summary": "In dark, a small card such as the list of a path has a fine line and a short shadow instead of a wide one. Under more contrast and in forced colours its border stays. A host's own --rs-shadow applies as before."
      },
      {
        "kind": "updated",
        "page": "composer",
        "component": "Composer",
        "summary": "In dark, the lists above the field cast no shadow."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Settings table",
        "summary": "In dark, the ground of tables and of the usage card is one step darker. It follows the ground and ink of the host."
      }
    ]
  },
  {
    "version": "2.70.1",
    "build": 135,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Time picker",
        "summary": "A bare 12 means midnight where only that one can be used, as from 22:00 to 02:00. A reset of the form also works inside a shadow root."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Path",
        "summary": "A step the host hides stays hidden and is in no menu, and its slash goes with it. In the menu of a narrow window each name keeps its own direction."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Page and item list",
        "summary": "A solid or primary icon button in the head of a page keeps its own colour, so its sign can be seen."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialog",
        "summary": "A bar with a search field in a small dialog no longer cuts the select, date or time beside it. The field gives way first, then the bar takes a second row, by the width of the dialog and not of the window."
      }
    ]
  },
  {
    "version": "2.70.0",
    "build": 134,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "new",
        "page": "forms",
        "component": "Time picker",
        "summary": "A field that takes a typed time, such as 9, 930 or 21:15, with an arrow for the list of times. 12 or 24 hours follow the language, the value is always HH:MM. min and max limit the times that can be used, also over midnight, and step sets the distance between those in the list. In a form it can be required, and is sent and reset as other fields. In React: TimePicker."
      }
    ]
  },
  {
    "version": "2.69.5",
    "build": 133,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Path",
        "summary": "In a narrow window a long path in a bar folds the steps between the first and the last into a menu, from the front, and brings them back when there is room. A step with a menu of its own stays in its place. The new word pathSteps names the button of the menu."
      }
    ]
  },
  {
    "version": "2.69.4",
    "build": 132,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "An item can have a pin at its end: a target of its own for mouse and keyboard, which keeps the menu open. A submenu can have a search field and a width of its own, and search.count gives the words announced for the number of results. keys: 'capsule' draws the shortcuts on a capsule. Corrections: a resting mouse no longer marks an item after a key is used, and a menu opened again starts with an empty search, one marked item and the list at its top."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Search picker",
        "summary": "look: 'menu' draws the picker as a menu with a search field, for a short list beside a button. line: false or 'flush' leaves out the line under the field. A command with above: true stands over the rows, and note puts muted words, such as a date, after a name."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Pane group",
        "summary": "In React, the contents of a tab are there from the first frame. The same holds for every React component that changes itself while it is being mounted."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Popover",
        "summary": "A popover that opens above its button now keeps the room given in gap. Without gap it stays 6."
      }
    ]
  },
  {
    "version": "2.69.3",
    "build": 131,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialog",
        "summary": "The sections of a long list in a dialog have the heading of a settings page. Text in a box has the line height of a conversation, with a little less space between paragraphs."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Viewer",
        "summary": "The rows of an enlarged table stand on the line height of a conversation."
      }
    ]
  },
  {
    "version": "2.69.2",
    "build": 130,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu and context menu",
        "summary": "In a right-click menu opened with menu() at a point, a quick click that drifts a little no longer chooses a row, also near a window edge. The click that opens it chooses only when the button is held for a moment and dragged to a row."
      }
    ]
  },
  {
    "version": "2.69.1",
    "build": 129,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Review desk (reviewDesk, ReviewDesk)",
        "summary": "When an item is decided or changed elsewhere while someone writes about it, the text is no longer lost. It stays over the lists, read-only, with one sentence that says what happened and with Copy and Close. Until it is closed no letter decides; the buttons still do. Pass gone to say who decided it: it gets a ReviewRef (the ID and the revision, not the item) and returns a sentence such as 'Mira rejected “Spring menu” at 14:32.' Without it the desk says that the item is no longer in the queue or was changed. While items is empty or loading is set, and when the item is back with the same revision, it says only that the text is kept. The notice goes when it is closed or when exactly this text was accepted, also late. It never says whether the text was sent. A text nobody wrote is not kept. Of several kept texts the newest is shown first. Make a new desk (React: another key) when the account or the list changes. The words are reviewGone, reviewChanged, reviewKept and reviewKeptFor. With cards, the open text of one stays when another is decided. In the list, the line about marked items says that a decision publishes at once only when the current item has that decision."
      }
    ]
  },
  {
    "version": "2.69.0",
    "build": 128,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "new",
        "page": "forms",
        "component": "Slider (slider, Slider)",
        "summary": "One number on a track, as a native range input, with its value in words. With value the host owns it and passes each change of onChange back, corrected if it likes; with defaultValue the part keeps its own. The value is clamped and snapped as HTML does it, and the track keeps its width while it changes. look: 'steps' is the wide track for a few levels. A finger takes the thumb on 44 by 44 points."
      },
      {
        "kind": "new",
        "page": "forms",
        "component": "Range slider (rangeSlider, RangeSlider)",
        "summary": "A lowest and a highest number on one track, each thumb with its own name, keys and value in a form. value and defaultValue work as on the slider, with a pair. Two thumbs on one value stay reachable. In a form field the pair takes the name of the label."
      },
      {
        "kind": "new",
        "page": "collections",
        "component": "Avatar (avatar, Avatar)",
        "summary": "A picture, or initials on a disc whose colour stays with its key, in any size. tone: 'neutral' is a quiet disc with the ordinary text colour, for a count such as +3. A flag or a joined emoji counts as one letter."
      },
      {
        "kind": "new",
        "page": "forms",
        "component": "File drop (fileDrop, FileDrop)",
        "summary": "Takes files only, by a drop, a paste of copied files or its button, and never draws them. Another kind, a folder, a file too large or one too many is refused in words; a refused file leaves the one taken before as it was."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Form field (formField, FormField)",
        "summary": "A control of yours that is a group, such as the two thumbs of a range slider, is named by the label of the field."
      }
    ]
  },
  {
    "version": "2.68.6",
    "build": 127,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu and context menu",
        "summary": "In WebKit, as in Mac apps, the right-click menu of contextMenu() no longer closes when the button is let go. It opens at the press, and you can drag to a row and release to choose it; menu() at a point did not have this fault."
      }
    ]
  },
  {
    "version": "2.68.5",
    "build": 126,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Review desk (reviewDesk, ReviewDesk)",
        "summary": "Select all with 1,000 cards no longer stops WebKit 17.4 for a second: it takes 42 to 77 ms there, where 2.68.2 took 927 to 1,005 (medians, DOM and React, measured on a busy Mac). Unmarking all is as fast. A marked row of an item list now has the attribute data-selected; the look stays the same."
      }
    ]
  },
  {
    "version": "2.68.4",
    "build": 125,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Text field",
        "summary": "A text area with the field class is as high as its rows; without rows it grows from 32 to about 55 px. It is never lower than a field (32, 44 on touch) unless you set min-height too."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Buttons and segments",
        "summary": "Beside a search field, also a large one, the tools, clusters and tabs of a page or a folder take its height. The tabs of a settings page with a search field at their end stay 28."
      }
    ]
  },
  {
    "version": "2.68.3",
    "build": 124,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Button",
        "summary": "On solid and primary buttons the detail text has the colour of the label. A pressed one has the usual text colour on its grey surface, also as the main button in the head of a page. Under the pointer they fade less, so that the label stays readable in dark."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialog",
        "summary": "In the rows of a dialog, a solid or primary icon button keeps its own colour. In a form dialog in dark, a value button without a menu gets stronger under the pointer."
      }
    ]
  },
  {
    "version": "2.68.2",
    "build": 123,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Review desk (reviewDesk, ReviewDesk)",
        "summary": "Select all with 1,000 cards is fast again in Safari's engine on this Mac: 29 to 33 ms, where 2.67.0 took 63 to 74 (medians, DOM and React). Unmarking all is as fast. The look and the place of the cards stay the same. In WebKit 17.4 one decision with 1,000 cards takes 80 to 86 ms, measured on a busy Mac, and Select all still takes about a second there, as in 2.67.0."
      }
    ]
  },
  {
    "version": "2.68.1",
    "build": 122,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Button",
        "summary": "The text of a button is lighter: weight 430, before 510. It has no letter spacing of its own, before -0.08 px. This is the button without a size and with size: 'medium', also in segments, toolbars and the review desk. Other sizes, and parts that set their own weight, keep it. Such a button in a callout keeps 510. When the system asks for more contrast, the text is 510 again. In our own views most buttons kept their width to within 1 px; the largest differences were about 2 px wider and 1.5 px narrower. A large button (size: 'large') has 4 px between its sign and its words, before 6. What your page has to check: if you set --ui-label to change the text of buttons, set font on your buttons instead, because buttons no longer read it. If you want the stronger text back, set font-weight: 510. If you gave a button a fixed width that just fits its words, look at it again. In a large button the sign stands 4 px from the word, before 6."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings rows",
        "summary": "The label of a setting outside a settings page has no letter spacing of its own, before -0.15 px, so a long label is up to about 5 px wider. Its weight is the same, and 510 when the system asks for more contrast. If a label just fits its line on your page, check that it does not wrap."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Select",
        "summary": "The text of a select has the weight 430, before 510, like the button beside it, so a select that is as wide as its text can be up to about 3 px narrower. It is 510 when the system asks for more contrast. A select in a row of a settings page had 430 already and does not change. A select no longer reads --ui-label: set font on it if you changed that variable."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings page",
        "summary": "In the path at the top of a settings page, a step before the last has 9 px at each side, before 10. The Back button has 4.6 px between its sign and the word, before 5."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "PageTabs",
        "summary": "On a page the tabs have 17 px at each side, before 17.5, and stand 4 px apart, before 3.5. With look: 'pills' they have 12 px at each side, before 11.5, stand 4 px apart, before 3.5, and their text has the weight 400, before 430."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Page and item list",
        "summary": "The main button of a page has 17 px at each side, before 17.5, and 4.7 px between its sign and the word, before 4. If it opens a menu it keeps the 4 px and has a margin of 0.5 px at its start."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Directory head",
        "summary": "The buttons of one entry have 9 px at each side, before 8, and 4 px between the sign and the word, before 5. In the compact head the sides were 9 already. In the bar of a directory a quiet button with words has 9 px at each side, before 10."
      }
    ]
  },
  {
    "version": "2.68.0",
    "build": 121,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "composer",
        "component": "PromptBox",
        "summary": "Pass your own dictation, or false for none. end adds controls before the microphone. box.update({ onStop, files }) shows Stop or switches files off, keeping the draft. dictateLabel and stopLabel name the buttons. With end, a one-row field that leaves the text less than 144 px takes two rows."
      }
    ]
  },
  {
    "version": "2.67.2",
    "build": 120,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Select",
        "summary": "A choice in a row of a settings page now has the measured faint fill and clearer border in dark. In light nothing changes. The theme and accent pills stay as they were."
      }
    ]
  },
  {
    "version": "2.67.1",
    "build": 119,
    "date": "2026-12-24",
    "changes": [
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Path",
        "summary": "A short path in a toolbar keeps its own width again. Since 2.65.0 it was stretched to a least width, so the controls after it moved and the last one could be cut off at the edge. A long path in a narrow bar gives way as before. To give a path a size of your own in a toolbar, set flex or flex-basis: width alone does not do it."
      }
    ]
  },
  {
    "version": "2.67.0",
    "build": 118,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "new",
        "page": "collections",
        "component": "Review desk (reviewDesk, ReviewDesk)",
        "summary": "One place to approve or reject waiting items, as a list with the current item beside it or as cards. It has filters, a text where a decision asks for one, marks for several items at once and a place for Undo. Only the box marks; a press on the picture opens the item. Buttons for marked items say how many: 'Reject · 3 marked'. A held or repeated key decides one item, and nothing is decided in the first 0.4 seconds after the next item stands there. What your page must do: pass the items that are left after onDecide, with the same object for an item that did not change. Give each item a revision that changes with its content. Give answerSeconds more than the time between two reads of your queue. Set publishes on every decision that puts an item out at once. Without onAsk no decision asks. Use onAsk for the question: return true to go on, anything else cancels and changes nothing. Ask for several marked items, and for an item that unseen in the verdict names, because its picture was not loaded and in view. For one item that was seen, hold the decision back for some seconds and pass undo; the next decision sends the held one. Pass undo only while nothing was sent. Set maxLength on a reason that your store limits. Reject onDecide with a plain sentence, as it is shown on the item. If your store refuses a new decision while an Undo is open, pass the decisions disabled with their why until then. Pass onUndo from the start, so that its place is kept. Import review.css and give the desk a height and the full width. DOM form: @remixxx/ui/review. React form: @remixxx/ui/react-review. Speed with 1,000 items is not measured on this version yet; an earlier build of the same day took 15 to 18 ms for one decision on cards in WebKit."
      },
      {
        "kind": "updated",
        "page": "controls",
        "component": "Action bar",
        "summary": "A button can show its key after the label with shortcut; the key itself stays yours. size sets the size of all buttons of the bar. describedBy names a text elsewhere on the page that says why buttons are locked. A button that is busy now says so to screen readers."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Item list",
        "summary": "selectLocked locks the box of a row: it says that it is locked and keeps its Tab stop, and your page ignores a press on it. Long lists do less work in WebKit when a row leaves or the focus moves. Rows look the same."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "Words and language",
        "summary": "New words for the review desk. They begin with review and can be set with setLabels or with labels on the desk. They come with the review entries, so other pages do not load them."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar",
        "summary": "Buttons that show with the pointer or the focus on a row cost less work in WebKit when the focus moves on a page with many elements. Nothing looks different. The same holds for the tab strip, card grid, resource card, toasts, wide tables in a thread and attached files."
      }
    ]
  },
  {
    "version": "2.66.0",
    "build": 117,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar",
        "summary": "A second sidebar, one that stands inside the page, now has the background of the page and one line towards the content. Only the sidebar of the window keeps its grey. This happens without a change of yours for a sidebar() or a .r-sidebar inside windowBody or a page. The sidebar of a nested window, a dialog or a popover keeps the grey. For a nav or aside of your own, write data-place=\"page\": it gets the background, the line and the row colours, and no width, padding or bars. sidebar({ place: 'page' }) says the same for a sidebar that the library cannot place, and place: 'window' keeps the grey. In React there is no Sidebar component: write data-place on your own element. You may now drop your own background, border and hover rules for such a list. Because of the line, the rows of a second sidebar are 1 px narrower. The line of a second sidebar stands at the end, and at the start when the sidebar is the last of several in its row. The library reads the order in the source. A splitter, a dialog, a popover and an element with the hidden attribute do not count. Where order or row-reverse shows the sidebar elsewhere, or a class of yours hides its neighbour or takes it out of the row, name the side with line or data-line: inline-end, inline-start, block-end, block-start or none. Where your own query puts the list above the content, border-width: 0 0 1px in that query moves the line under it. Inside a second sidebar a dialog, a menu, a window or place: 'window' has the colours of the first sidebar again."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar row",
        "summary": "In a second sidebar a row gets a fill under the pointer, weaker than the fill of the selected row. With more contrast the fills and the line are stronger. In forced colours the selected row has the highlight colour and the row under the pointer an outline. In the sidebar of the window rows still get no fill under the pointer. A disabled row in a second sidebar gets no fill, and a row keeps its fill while the pointer is on its button. For another fill under the pointer set --ui-row-hover with a class on the sidebar."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar section",
        "summary": "In a second sidebar a section title that stays in view has the background of the page, so rows do not show through it. Quiet text there is darker in light mode and reaches a contrast of 4.5. You may drop your own --ui-nav-surface for such a list."
      },
      {
        "kind": "updated",
        "page": "wizard",
        "component": "Wizard",
        "summary": "Beside the sidebar of a window, the list of steps has the background of the page and a line towards the step, or under the steps when the wizard is narrow. This happens without a change of yours. A wizard that fills a window without a sidebar keeps the grey list, as it does in a dialog or a popover. The new option place says it where the library cannot see it: write place: 'window' for a wizard beside a hidden sidebar, and place: 'page' where the sidebar comes after the window body in the source. A host that lays out the parts of the wizard itself gets no line."
      }
    ]
  },
  {
    "version": "2.65.0",
    "build": 116,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Search, FilterSearch",
        "summary": "They look as searchField() now: an icon, round corners, and the button for clearing inside the field. They are 32 px high with a mouse, 28 px on a compact page and 44 px on touch. The cross that the browser draws in a search field is gone: give clearLabel to Search for a button, Escape clears as before. To keep your own look: glyph={false} leaves the icon out, className stands on the frame (.r-search), so .rx2 .your-class.r-search { border-radius: 8px } gives square corners, and Field with onSubmit is a plain search input without a frame. Rules of yours for .rd-search-compact or .rd-search-input no longer match: use .rd-search and .rd-filter-search. FilterSearch keeps the class .rd-control-host, now on the frame itself. With a className on Search, the height in a column is yours to set. In a control bar Search is at most 320 px wide. Put a field and the buttons and selects beside it in r-controls, so they have one height, also on a compact page. In a toolbar the field keeps room for its icon and the word Search, and a select for two letters: a select in a toolbar is at least 64 px wide. Where they do not fit in one row, the bar has a second row, by its own width and not that of the window. If your rule reaches a plain searchField() in such a bar only through its parent, as in .overview .r-search { flex: 1 }, add max-width: none to it; a class on the field itself does not need that."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialog",
        "summary": "In a toolbar with a search field, selects and segments now have the height of the bar too: 36 px, and 44 px on touch. All of it, with the second row in a narrow window, now holds for the React fields as well. A gallery keeps its sizes."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "SearchField",
        "summary": "On touch a search field is at least 44 px high, also in the head of a page and beside the tabs of settings. Before it was 32 px outside of bars. On a compact page it is 28 px high, as other fields there. In the bar over a file tree, selects have the height of the bar."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Segmented",
        "summary": "In a toolbar without room for everything, the search field and the selects get narrower first, down to a least width. Then the segments scroll in themselves. Where the bar itself has no room, a toolbar with a search field and segments has a second row, by its own width and not that of the window. The chosen segment and the one that gets the focus come into view, and the focus ring lies inside. The same with and without React."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Path",
        "summary": "In a toolbar without room a path gets narrower: the steps before the last one are shortened first, and the last one after them. In a narrow bar this is meant for short paths: with about eight steps the last name may have no room left. Beside a search field the path has a row of its own where the bar has no room for both. A step that is cut says its whole name under the pointer and can still be pressed, as long as it has room."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Select",
        "summary": "In Safari 17.4 a long choice in a narrow select no longer makes the page wider than the window."
      }
    ]
  },
  {
    "version": "2.64.4",
    "build": 115,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "panels",
        "component": "Confirmation",
        "summary": "Changed for hosts: confirm() and ConfirmDialog now open with Cancel in focus, also without danger. Enter right after opening now cancels and gives false; before, it confirmed. Please check tests that press Enter: let them press the action button. An element with autofocus in content and the phrase field keep their focus. For a harmless question, set focus: 'action'. With danger it is ignored."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "PageTabs",
        "summary": "Correction: in Chrome, tabs that had turned into a menu could let the page scroll 4 pixels sideways. They no longer do. Please check: the focus ring of the tabs is now drawn inside each tab in every browser, as it already was in WebKit."
      },
      {
        "kind": "updated",
        "page": "controls",
        "component": "SettingsCard",
        "summary": "Correction: in React, several actions of PageHeader or Surface were spread over the line. They now stand together with the usual gap. With disclosure, the actions of RXSettingsCard no longer touch. A single element stands where it stood."
      }
    ]
  },
  {
    "version": "2.64.3",
    "build": 114,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "panels",
        "component": "Popover",
        "summary": "Correction for WebKit 17: a dialog, a drawer or the command palette that stands in a popover was open but not seen, and the page was blocked. It is now seen, the popover stays behind it, and it is back when the dialog closes. In every browser a dialog also stays seen when your page closes the popover around it. Please check: in WebKit 17 a popover that you close while a dialog in it is open comes back when that dialog closes. Put the dialog outside the popover if it should not."
      }
    ]
  },
  {
    "version": "2.64.2",
    "build": 113,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "Correction: a menu with a search field that was opened again while it was still closing kept the old text and showed only the rows it had found. Now it starts with an empty field, every row and the first one marked. A host that filters with onSearch passes all its items again when it opens the menu."
      }
    ]
  },
  {
    "version": "2.64.1",
    "build": 112,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "panels",
        "component": "Popover",
        "summary": "Correction: when a host takes a field out and puts the same one back while the popover opens, the field has the focus again. Before, the focus was lost to the page."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Tooltip",
        "summary": "Correction: in current WebKit a long tooltip near the edge of the window could be narrow and tall at its first opening, and stand elsewhere at the next. Now it has its full width from the start."
      }
    ]
  },
  {
    "version": "2.64.0",
    "build": 111,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "new",
        "page": "panels",
        "component": "Popover",
        "summary": "tools puts your own buttons at the end of the head and makes the popover a panel, as for notifications: a line under the head, no close button, content up to the edges. Escape, its button and a press outside close it; with stay: true a press outside does not. It also shows the head with header: false. Corrected: Escape in a menu, a list or a popover inside a popover closes only that one and gives its button the focus. The next Escape closes the popover. menu() does the same in a dialog. Please check: a listener for Escape on document no longer hears the press that closed a menu()."
      },
      {
        "kind": "new",
        "page": "runs",
        "component": "Skeleton",
        "summary": "skeleton(label, rows, { picture: true }) and SkeletonText with picture draw loading rows with a disc and two bars, for people or notifications. Every skeleton now also holds its label as hidden text for screen readers, so its first child is that text and no longer a bar. Its rows are visible in forced colours."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Menu",
        "summary": "Correction: Escape closes a menu whose rows are all disabled, and not the dialog around it."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Tooltip",
        "summary": "Correction: Escape on a button with tooltip() hides the tooltip only, not the popover around it."
      }
    ]
  },
  {
    "version": "2.63.0",
    "build": 110,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "panels",
        "component": "Popover",
        "summary": "With fill: true the card has its line just outside, quieter rules between its sections in dark, a quieter cross and clearer labels. Under more contrast the rules are as strong as before. Its button has no fill while the card is open. This applies to every popover with fill."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "ButtonGroup",
        "summary": "In a joined group, a button that opens a menu or a popover keeps the round ends of the group."
      },
      {
        "kind": "updated",
        "page": "composer",
        "component": "Composer",
        "summary": "Holding Tab a little too long while choosing a suggestion no longer moves the focus out of the field. The next press of Tab does."
      }
    ]
  },
  {
    "version": "2.62.0",
    "build": 109,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Pagination",
        "summary": "Shows the first page, the three around the current one and the last, with dots between. The next button stays under the pointer while you page. A narrow place gets \"Page 3 of 20\" between the arrows, and compact: true always does. update({ page, total }) changes it in place. New in React: Pagination from @remixxx/ui/react. A page of yours that builds pagination() anew for every page can use it instead. A focus that your page moves in the same render stays where you put it. Please check: total starts at 1, so use Math.max(1, …) for an empty list. From 4 pages on the row is wider than before: 284 px from 7 to 99 pages, up to about 350 px with four digits. In a narrow box without container-type set compact: true."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "DataTable",
        "summary": "In React, the row of pages has buttons for the first and the last page and turns into words in a narrow table. It is in the server markup and follows a changed number of pages. LocalTable has the same. Please check: a page that is NaN or a number of pages that is a fraction is now an error on the server too. Check places made for the narrower row."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "PageTabs",
        "summary": "In React, an option can have a glyph, an icon before its label. The arrow keys follow right-to-left text. A value that no option has presses nothing and no longer throws. Please check native keydown listeners between the tabs and the React root: they now hear the arrow keys first, with defaultPrevented still false. Use onKeyDown there."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Column list",
        "summary": "New example of a list with pages."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Segmented",
        "summary": "In React, an option of Segments can have a glyph. The chosen button is marked in forced colours, in PageTabs too. Native keydown listeners: as for PageTabs."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Field",
        "summary": "The React controls Field, Search, FilterSearch, Toggle, Check, Select and FilterSelect are in the server markup and keep their element and the focus when their options change. Only Search makes a new field when clearLabel comes or goes; the focus and the caret go with it. They look as before. Field needs no className. Please check native keydown listeners around Search and FilterSearch: they now hear Escape and Enter before the field handles them."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Select",
        "summary": "In React, an open list stays open when its options change."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Checkbox",
        "summary": "In React, Check takes disabled."
      },
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Spinner",
        "summary": "The React Spinner of @remixxx/ui/react is in the server markup and may stand in a paragraph. Please check: it is a span now, so a selector such as div.rk-row no longer finds it."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "ProgressBar",
        "summary": "In React, a Progress with a value takes a label for screen readers. Progress, Meter, Distribution, Trend and TrendBars are in the server markup. Please check: a Progress with a label and NaN, a Trend or TrendBars with NaN or null among its values, and TrendBars with a negative number, are now an error on the server too. Leave such values out."
      },
      {
        "kind": "updated",
        "page": "runs",
        "component": "Log list",
        "summary": "In React, the first 30 lines are in the server markup."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "Words and language",
        "summary": "New words for setLabels: previousPage, nextPage and pageOf(page, total), for the page numbers."
      }
    ]
  },
  {
    "version": "2.61.0",
    "build": 108,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar row",
        "summary": "While the menu of one of its hover buttons is open, a row keeps these buttons in view and has the fill of a selected row. A row that opens a menu itself has the same fill."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar",
        "summary": "A button in the bars or section titles of a sidebar has one fill while its menu is open, 5% of the text colour. In dark, the button in a section title had 8% before and the bars 4.5%. The button after a shortened list has the regular weight."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar footer",
        "summary": "The name in the footer is at full strength while its menu is open."
      },
      {
        "kind": "new",
        "page": "menus",
        "component": "Menu",
        "summary": "hintSize 'large' gives items with a description roomy rows of 54 px. A menu above its button keeps the same distance as one below: 5 px, before 4, and 9 for a bar of reactions, before 8. A submenu beside a menu that opened upwards ends level with its item and grows upwards."
      }
    ]
  },
  {
    "version": "2.60.0",
    "build": 107,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "new",
        "page": "monitoring",
        "component": "BarList",
        "summary": "The ranked bars are a React component too. Each bar can be read with the keys or the pointer, with its share of the total, and an empty list says so."
      },
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Heatmap",
        "summary": "The heatmap is a React component too. It is one tab stop with arrow keys through its cells, and can name more columns and write its numbers into the cells."
      },
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Funnel",
        "summary": "The funnel is a React component too. It shows the share of the first step beside each step and compares it with the step before in its tooltip. Names and numbers stay whole beside each other, also when the numbers are large. It grows with its steps, about 40 px each, so its card must be able to grow; four steps have the height of before."
      },
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Histogram",
        "summary": "A new chart for how many values fall into each range, with the ranges on the axis, a tooltip, keys and a data table, for plain pages and React."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "chart",
        "summary": "Every chart has a text for empty data, and those with a cursor take your own words for the reading and report the chosen point. The first and the last word under the columns are never cut. Please check your page: the markup inside ranked, heatmap, calendar and funnel has changed, so look at your own styles for their .rc- classes. Empty lists no longer throw but show the text of empty. Hovering a line, area, columns or stacked chart now moves its cursor. Long names of ranked bars wrap at 45% of the chart. In right-to-left text the plots of line, area, columns and stacked run from left to right."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "WorkloadBars",
        "summary": "Names every Mac in full and in view. Minutes have their own scale with the unit, and errors can be seen beside large counts. Please check your page: where the columns have no room they become rows of bars, and the chart grows in height, so its card must be able to grow."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "GroupedColumns",
        "summary": "With names set to all, every group is named in full, and columns that would have to scroll become rows of bars. A series can write its values over its columns, and the tooltip stays in view while a chart scrolls. Very small values are drawn at least 3 px high, and the axis makes room for long numbers, in AreaChart too."
      },
      {
        "kind": "updated",
        "page": "colors",
        "component": "Chart colors",
        "summary": "The four chart colors are available on every page of the library and not only inside a chart."
      }
    ]
  },
  {
    "version": "2.59.0",
    "build": 106,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "PromptBox",
        "summary": "Please check your page: approvals and effort levels are no longer built in. Pass approvals and levels, and model or models for the name. Without approvals there is no access button. Without levels an effort is ignored and there is no slider. Levels without a model show the level alone, and the button is named Effort and the level. Without a model and levels there is no button, also not for modelNote, fast or levelOnly alone. The list of approvals is headed Approvals, and a new chat says Describe a task: set approvalHeading and placeholder for other words. The one-row form no longer causes a ResizeObserver error. The README lists all of it under What a host passes itself."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Preferences",
        "summary": "Please check your page: the built-in profile and Keyboard shortcuts pages are gone. Pass your own in pages, each with a label and content, beside the built-in pages you keep. Window buttons are no longer drawn, so without data-window-controls Back to app stands at the top edge. In a real window set data-window-controls: it keeps the room, now also at 768 px and narrower, where the top row is then 87 px high with a mouse. windowControls: true draws the buttons for a page that only shows a window. The section titles are now Look on Appearance and Colors on Color mode, and the sentences beside color mode, theme, accent, background, foreground and font are new on every page that shows them. The search finds Appearance by look, no longer by visual."
      },
      {
        "kind": "updated",
        "page": "composer",
        "component": "Composer",
        "summary": "In an engine without field-sizing the field now grows with its text, and shrinks again after sending or a form reset."
      },
      {
        "kind": "updated",
        "page": "icons",
        "component": "Icon",
        "summary": "The new token --ui-icon-stroke sets the line of the icons inside an element; the check mark keeps its own. A stroke-width in your own styles wins over it, in a cascade layer or not, and now for the React icon and the icons in most parts too. The markup, in server output too, holds stroke-width=\"var(--ui-icon-stroke, 1.5)\" in place of 1.5, so a test that compares it needs the new text."
      }
    ]
  },
  {
    "version": "2.58.0",
    "build": 105,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Button",
        "summary": "Also without touch: in a small bar (28 px), a large bar (36 px) and the bar over a file tree (28 px), joined buttons now have the height of that bar. Before they were 32 px high in all of them. Bars of the normal size stay at 32 px. The arrow after a button is never narrower than 24 px. Joined buttons that are equals keep their rim of 2 px in the file tree bar and in settings too. In the bar over a file tree that arrow goes from 28 to 24 px. On touch, joined buttons and single buttons with the tone capsule are 44 px high, as the field beside them, and their round signs and arrows get wider too. A full bar needs more room there: check yours in a narrow window. In the toolbar of a dialog the search field is 44 px high there as well. Set --rk-h on the group or the button for a height of your own."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialog",
        "summary": "Also without touch: in a dialog, buttons, joined buttons and capsules in a toolbar with a search field are now 36 px high, as the field is. Before, normal buttons were 28 px, joined buttons and capsules 32 px and large buttons with words 40 px. Selects and other fields there keep their own height. On touch the search field is 44 px, as the buttons are. With a mouse the toolbar of a gallery keeps the sizes it had. In a narrow window (up to 480 px) a dialog toolbar with a search field, except in a gallery, now goes over to a second row when it is full, and its search field stays at least 140 px wide."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Settings page",
        "summary": "Also without touch: neutral buttons joined in one on a settings page now look as joined buttons do everywhere: no grey fill of their own, round inside the capsule with a rim of 2 px, and the height of the capsule. Single buttons there are unchanged."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Resource card",
        "summary": "A card keeps its small buttons on touch, and each takes a press over a height of 44 px. In width the press area is that of the button, so an arrow or a short word is narrower than 44 px. The press areas of two neighbours do not lie over each other. A round button with the tone capsule is 32 px with a mouse, no longer 36, and 44 px on touch, in a card and over a picture."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Path",
        "summary": "In a bar, a step of a path takes a press over the whole height of its capsule, not only on its text. The rows of a menu() opened from a step have the look and height of a menu again, no longer those of a step."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Bar over a file",
        "summary": "From right to left, the added and removed lines keep the sign before the number: -484, not 484-."
      }
    ]
  },
  {
    "version": "2.57.3",
    "build": 104,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "panels",
        "component": "Popover",
        "summary": "When a page of yours replaces the content of a popover at every opening, the new field gets the focus each time. Before, this worked only at the first opening."
      }
    ]
  },
  {
    "version": "2.57.2",
    "build": 103,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "Correction, please update: on a busy page a key pressed right after menu(trigger, items) opened could be lost. The focus is now in the list as soon as it opens. The list opens in the click itself, so two things change for a page of yours: a listener on the whole page that closes open lists on every click must leave out the button that opens them, and preventDefault in a click listener added after menu() no longer stops the opening."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Popover",
        "summary": "Correction, please update: on a busy page Escape in a list inside a popover could close the popover too. Now it closes only the list. The focus is in the popover as soon as it opens, under the same two conditions as for a menu. A control with data-autofocus gets it under a title too, and the text of a field is marked, so typing replaces a word that was left in it. The example Rename note shows it."
      }
    ]
  },
  {
    "version": "2.57.1",
    "build": 102,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "guide",
        "component": "Type declarations",
        "summary": "The DOM factories of the parts now declare id and className, as the React forms already did, and iconButton declares its label option. Nothing changes while a page runs."
      },
      {
        "kind": "new",
        "page": "guide",
        "component": "Package fields",
        "summary": "The package now exports releases.js, with its types, and package.json, and names its files and license."
      }
    ]
  },
  {
    "version": "2.57.0",
    "build": 101,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Button",
        "summary": "Joined buttons that are equals, only icons or only words, are now round inside the capsule with a rim of 2 px. This happens without a new option. A group of words gets wider, for example \"One | Two\" from 81 to 104 px, so a full bar can overflow sooner in a narrow window: check yours. A button joined with its arrow looks as before, and a group in a resource card keeps its look and its height of 28. Where your own CSS gives joined buttons a height, it applies again."
      },
      {
        "kind": "new",
        "page": "chat",
        "component": "Bar over a file",
        "summary": "changeTotals(added, removed, label) shows the added and removed lines in green and red, also as the last part of a joined group beside a button with a menu. The label is required: it is what a screen reader says. In light the green is darker, with a contrast of 4.53. The red in dark is drawn as measured, with a contrast of 3.88, and gets 5.66 when the system asks for more contrast. Do not let the color alone carry the meaning."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "ground: 'solid' gives a menu, or one submenu, a solid ground. A menu opened from a round button in a capsule keeps its distance from the capsule instead of the button, also beside the button and from right to left."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Popover",
        "summary": "A path in a popover has no capsule of its own. It wraps, and a long name breaks instead of scrolling sideways."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Tab strip",
        "summary": "A pressed icon button beside the tabs has the measured fill. A pressed button with the tone capsule keeps its blue."
      }
    ]
  },
  {
    "version": "2.56.2",
    "build": 100,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "composer",
        "component": "promptBox",
        "summary": "Correction, please update: holding Enter to choose an entry in the list of \"/\", \"@\" or \"$\" could also send the unfinished message, and in an entry with an inner list it chose there too. Affected: 2.10.0 to 2.56.1. Sending now needs a new press, and a held key opens an inner list without choosing in it. Only one row is filled: a moving mouse sets the mark, and Enter takes that row. A name typed in full is the first match. When only disabled entries match, no row is marked and Enter sends the text."
      }
    ]
  },
  {
    "version": "2.56.1",
    "build": 99,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Page of a new tab",
        "summary": "A tile keeps its width when there are fewer tiles than fill a row. Before, a few tiles were stretched over the whole row."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar",
        "summary": "At the end of the list the last row shows in full. The fade at the lower edge only tells that more follows. Browsers without scroll-driven animations keep the fade as it was."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Conversation",
        "summary": "A trace of the messages shows under the bar at the top, with a softer fade."
      },
      {
        "kind": "updated",
        "page": "composer",
        "component": "promptBox",
        "summary": "The list of \"/\" opens without a marked entry. Down marks the first entry, Up the last, and a typed word marks the first match. Until then Enter and Tab do nothing and the draft is not sent; before, Enter chose the first entry. The lists of the other signs are unchanged. With forced colours the focus in the effort menu shows after a click too."
      }
    ]
  },
  {
    "version": "2.56.0",
    "build": 98,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "composer",
        "component": "promptBox",
        "summary": "modelLimit shows a used-up limit, with its text and actions, over a locked effort slider. levelOnly shows the effort alone, and the button's name says so: Effort Low. In high contrast the menus of the composer and the slider have edges."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Toolbar",
        "summary": "toolbar('', 'Name') counts as a bar with a name. Beside a sidebar in a window with window buttons the name starts 20 px in, as elsewhere."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Viewer",
        "summary": "In a narrow window the buttons stay inside: less room beside their words, then a second line."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "ButtonGroup",
        "summary": "The React Button marks an arrow to other choices by itself (chevronDown with r-only). Own markup sets data-arrow."
      }
    ]
  },
  {
    "version": "2.55.0",
    "build": 97,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "panels",
        "component": "confirm",
        "summary": "Correction, please update: a held Enter or Space that opened a confirmation no longer confirms it. Affected: confirm(), ConfirmDialog, dialog() and Dropdown from 2.7.0 to 2.54.1, popover() with data-autofocus from 2.15.0. A confirmation with danger was safe."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu and context menu",
        "summary": "A held key no longer chooses the first entry. Affected: menu() from 2.0.0, contextMenu() from 2.3.0 and the composer's menus from 2.1.0, all to 2.54.1; menu.js from 2.15.0 to 2.21.0."
      },
      {
        "kind": "new",
        "page": "reference",
        "component": "guardHeldKeys",
        "summary": "held-key.js: a press of Enter or Space acts only on the element it began on, until the key is let go. Every part that moves the focus brings it, for the whole window; a closed shadow root and an iframe without the library stay outside. Only another window, such as a popup, needs the call guardHeldKeys(view)."
      }
    ]
  },
  {
    "version": "2.54.1",
    "build": 96,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Usage settings",
        "summary": "Usage card: exact sums, a limit of 0, and better narrow and high contrast layouts."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Pane group",
        "summary": "With small sections (rows: small) directly in the navScroll under its bar the title of a pane starts where the names of the sections do."
      }
    ]
  },
  {
    "version": "2.54.0",
    "build": 95,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Toolbar",
        "summary": "Over a web page the address is a pill between round buttons. Over a document the bar starts with its name and has no line. toolbar() recognises a name that is its first child, as text, strong, b or a heading; own markup sets data-named."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "ButtonGroup",
        "summary": "A joined group that starts with an icon and has words gives each button its own 28 px surface. An arrow to other choices made with button() or iconButton() and chevronDown stays narrow and quiet."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar",
        "summary": "Small rows: the first row that opens more stands 2 px closer to the plain row before it."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Viewer",
        "summary": "A drawing in a card fits the window at 100 %, also a narrow one. A button or link with words beside Close is as wide as its words."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Popover",
        "summary": "With small rows the line of the card stands just outside it, as on a menu."
      }
    ]
  },
  {
    "version": "2.53.0",
    "build": 94,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Usage settings",
        "summary": "settingsUsage: look: 'card' shows one limit in a frame, with a title, a line of text and a thin bar. Both looks stay visible in high contrast, and long names wrap."
      }
    ]
  },
  {
    "version": "2.52.1",
    "build": 93,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "panels",
        "component": "Form dialog",
        "summary": "A solid or primary button with a label keeps its colour and is readable in a row and directly in the panel, closed, under the pointer and while its menu is open. Directly in the panel it is a button, not a row of the list."
      }
    ]
  },
  {
    "version": "2.52.0",
    "build": 92,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Button",
        "summary": "While its menu is open a button is filled as strongly as measured: not at all as a link in text, as part of a path or as the large value of a form row, weaker in the bars of a sidebar and in the tools of a page. A solid or primary button keeps its colour. In a prompt box the fill is no longer drawn twice."
      },
      {
        "kind": "updated",
        "page": "icons",
        "component": "Check mark",
        "summary": "The check mark is taller and clearer in the same box. Text beside it stays where it was."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "New option align: 'center' puts a menu on the middle of its button. Near an edge of the window it moves only as far as it must."
      }
    ]
  },
  {
    "version": "2.51.4",
    "build": 91,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Breadcrumbs",
        "summary": "In light appearance the names of the pages above have a contrast of 5.3:1, before 3.3:1. Dark stays as measured. The labels of narrow list rows and quiet buttons in a form use the same colour, --ui-quiet."
      }
    ]
  },
  {
    "version": "2.51.3",
    "build": 90,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "controls",
        "component": "Settings pages",
        "summary": "The status badge, the head of a table and the gap beside a sign in a button stand as measured."
      }
    ]
  },
  {
    "version": "2.51.2",
    "build": 89,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "chat",
        "component": "Conversation: card of changed files",
        "summary": "The card's edge takes no room, so its rows use the full width. The head has its own brighter edge with round upper corners, and the icon, title, line counts and buttons stand on the measured half point."
      }
    ]
  },
  {
    "version": "2.51.1",
    "build": 88,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "controls",
        "component": "Settings rows",
        "summary": "Text and controls stand on the measured half point, and rows no longer drift apart in WebKit."
      }
    ]
  },
  {
    "version": "2.51.0",
    "build": 87,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "panels",
        "component": "Popover",
        "summary": "fill lets a popover reach from its button down to the end of the window, with a line between its sections, for facts about what is open."
      }
    ]
  },
  {
    "version": "2.50.0",
    "build": 86,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Fact list",
        "summary": "columns sets the width of the labels, so labels stay beside their values in a narrow card too."
      }
    ]
  },
  {
    "version": "2.49.0",
    "build": 85,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "new",
        "page": "guide",
        "component": "Reduced transparency",
        "summary": "With Reduce transparency on in the system settings, or data-transparency=\"reduced\" on the html or rx2 element, menus, dialogs, the search palette, notices, example prompts on a picture and bars over a conversation have a solid ground, without blur or fade. Tokens such as --ui-solid-page let your own surfaces follow. Tauri apps on macOS need the attribute, because WebKit does not report the setting."
      }
    ]
  },
  {
    "version": "2.48.0",
    "build": 84,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "new",
        "page": "chat",
        "component": "Conversation: a tool call that opens something",
        "summary": "A tool call with opens is a button, and onOpenCall reports the press, for example to open the chat of an agent. picture shows a small picture in place of its icon."
      }
    ]
  },
  {
    "version": "2.47.0",
    "build": 83,
    "date": "2026-12-23",
    "changes": [
      {
        "kind": "updated",
        "page": "chat",
        "component": "Conversation: note between two rules",
        "summary": "A note keeps to one line where there is room for it, and the next question after it keeps the same distance as after a finished answer."
      },
      {
        "kind": "new",
        "page": "icons",
        "component": "Icon circleAlert",
        "summary": "A new icon: a circle with an exclamation mark."
      }
    ]
  },
  {
    "version": "2.46.1",
    "build": 82,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "guide",
        "component": "Smaller bundles in React",
        "summary": "A component imported from react-shell.js no longer brings the whole conversation, Markdown and the virtual list with it. Look and behaviour are unchanged."
      }
    ]
  },
  {
    "version": "2.46.0",
    "build": 81,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "collections",
        "component": "Column lists: grid",
        "summary": "With grid, the arrow keys go from cell to cell in ColumnList and VirtualColumnList, also over thousands of rows. The list is one stop for Tab, and the focus follows its row when the rows are sorted. Off by default."
      },
      {
        "kind": "new",
        "page": "collections",
        "component": "Virtual column list: sideways",
        "summary": "With sideways, a list with many columns scrolls to the side while the first column stays in view. Off by default."
      }
    ]
  },
  {
    "version": "2.45.1",
    "build": 80,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Virtual column list",
        "summary": "The focus stays on its row, and the list keeps its place, when the width changes."
      }
    ]
  },
  {
    "version": "2.45.0",
    "build": 79,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "chat",
        "component": "Conversation: button in the card of the rail",
        "summary": "railAction puts one button of the host at the end of the title in the card beside the marks: a label, an icon, an optional pressed state and a callback. The card itself ends after three lines; a cut fourth line no longer shows."
      },
      {
        "kind": "new",
        "page": "icons",
        "component": "Icon bookmark",
        "summary": "A new icon."
      }
    ]
  },
  {
    "version": "2.44.0",
    "build": 78,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "chat",
        "component": "Conversation: colours in a diff",
        "summary": "highlightLine colours the diffs of a conversation line by line, with the same function as the code editor and the diff. Give each diff its file.language. Without either, the lines stay plain."
      }
    ]
  },
  {
    "version": "2.43.1",
    "build": 77,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Pane group",
        "summary": "The fill of the title of a pane has round ends, as measured."
      }
    ]
  },
  {
    "version": "2.43.0",
    "build": 76,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "A list can start right under its search field, items can show a sample of type, and descriptions can stand in rows of 49. Menus and submenus stand exactly at their button and their item."
      }
    ]
  },
  {
    "version": "2.42.5",
    "build": 75,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Directory head",
        "summary": "The compact head of one entry: an outline button has a faint fill, and a removing button is a red ring with red words, stronger with more contrast."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Directory prompts",
        "summary": "The green word of a light example prompt is easier to read over a dark picture."
      }
    ]
  },
  {
    "version": "2.42.4",
    "build": 74,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Button",
        "summary": "A button stays filled while its menu, list or popover is open."
      }
    ]
  },
  {
    "version": "2.42.3",
    "build": 73,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Select",
        "summary": "All selects in a React settings card have the height of the other fields."
      }
    ]
  },
  {
    "version": "2.42.2",
    "build": 72,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Pane group",
        "summary": "The title of a pane, its chevron and the menu under it stand exactly where they were measured."
      }
    ]
  },
  {
    "version": "2.42.1",
    "build": 71,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Data table",
        "summary": "Table cells with a single button, link or checkbox take the focus directly from the arrow keys."
      }
    ]
  },
  {
    "version": "2.42.0",
    "build": 70,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "A stepper row changes a value in steps and can set it back, a head with an icon says what the menu is about, a group title can have a button, and hintSize medium gives descriptions of 12 px."
      }
    ]
  },
  {
    "version": "2.41.1",
    "build": 69,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "DirectoryPage",
        "summary": "The page of one entry: text in lines of 21, and entries, facts and sections where they were measured."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "DirectoryPrompts",
        "summary": "Example prompts on a picture let a quarter of it through; without a picture the fill is whole."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Breadcrumbs",
        "summary": "A step with href is a link; a plain press is still reported through onSelect."
      }
    ]
  },
  {
    "version": "2.41.0",
    "build": 68,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "File tree",
        "summary": "Names, counts and signs stand as measured, and changed files have a trace of the accent behind them."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Code view",
        "summary": "highlight colours a file line by line, with the same function as in the code editor. Only the lines down to the view are read."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Diff of files",
        "summary": "highlight colours the lines of a diff. The old and the new side are each read in their own order."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Code editor",
        "summary": "One set of colours with the code view and the diff, and two more kinds of words: variable and punctuation. Plain text is nearly white on dark."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Bar over a file",
        "summary": "Capsules have finer edges and a soft shadow, and a full bar fits a narrower pane."
      },
      {
        "kind": "new",
        "page": "icons",
        "component": "Icons",
        "summary": "folders and fileSearch."
      }
    ]
  },
  {
    "version": "2.40.0",
    "build": 67,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "An item with switch turns something on and off: a switch at its end in rows of 40, spoken as a checkbox. The menu stays open while the host passes the new items."
      }
    ]
  },
  {
    "version": "2.39.0",
    "build": 66,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Data table",
        "summary": "A table with a row action or selection is one tab stop: arrow keys go from cell to cell, Enter goes into a cell with controls and Escape back. grid turns it on or off for one table, also in the DOM form. Tables that only show data stay as they are."
      }
    ]
  },
  {
    "version": "2.38.0",
    "build": 65,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Window and sidebar parts",
        "summary": "The line around a docked main pane shows on all four sides. Before, the content covered the top, right and bottom."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Conversation",
        "summary": "More room after a finished answer, rounder bubbles (22 px), tool lines and command blocks at their measured height, and digits of one width while a tool line counts. The card of changed files has lower buttons and an icon of its own, and the preview in the message rail shows the last text of the answer."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Markdown",
        "summary": "Links to files show an icon for the kind of file. Links have their own color (--ui-link), bold text is 600 and inline code is slightly smaller."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Markdown view",
        "summary": "The page of a file breaks its lines as an editor does and keeps the white space of the source."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Diff of files",
        "summary": "The added and removed counts have even digits and closer spacing."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Popover",
        "summary": "fit puts a file tree or a path in a card with 4 px around it. height sets a fixed height."
      },
      {
        "kind": "new",
        "page": "icons",
        "component": "File and change icons",
        "summary": "filePlain, fileTile, dollar and changes."
      }
    ]
  },
  {
    "version": "2.37.0",
    "build": 64,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "composer",
        "component": "Composer",
        "summary": "The rows of the lists have the height of a menu row and start where they should, so their text stands in its exact place. Headings between rows have their right height, and what @ lists has the spacing of the list of the + button."
      }
    ]
  },
  {
    "version": "2.36.0",
    "build": 63,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar section",
        "summary": "sticky keeps the title and its buttons at the top while the rows of a long section scroll under them, until the section ends. Rows end at the line under pinned rows."
      }
    ]
  },
  {
    "version": "2.35.0",
    "build": 62,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Card grid",
        "summary": "look: 'frame' puts a border around each card, with the picture in its own size over the name and a sentence. The whole card is one button."
      }
    ]
  },
  {
    "version": "2.34.0",
    "build": 61,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Setting select",
        "summary": "RXSettingSelect has the look and the list of select(), with groups, and stays a native select for React and forms. A value without an option is shown as it is. A press on the label of any select gives it the focus and no longer opens it."
      }
    ]
  },
  {
    "version": "2.33.0",
    "build": 60,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings page",
        "summary": "settingsIntro opens a page about one feature: a title, a text and a button beside a picture, or a picture of the whole width with buttons in its corner. A small button in the sentence under the page title gives its line the right height."
      }
    ]
  },
  {
    "version": "2.32.0",
    "build": 59,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings page",
        "summary": "settingsSplit puts rows or a plain table beside a picture, and under it on a narrow page. A settings table takes controlWidth: one width for all its dropdowns. The rows of a table with plain: true are 52 px high, and a settings row after it begins with a rule."
      }
    ]
  },
  {
    "version": "2.31.0",
    "build": 58,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Control bar",
        "summary": "{ control, width } gives a filter a fixed width, so it does not change its size with its value; its text stands at the start and its arrow at the end. In the bar of a settings page, tabs or the search field take the room that is left. In React: data-bar-width and --ui-bar-width on the control."
      }
    ]
  },
  {
    "version": "2.30.0",
    "build": 57,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Item list",
        "summary": "pictures: 'square' shows square pictures of 35 px. A list of files begins without a rule over its first row, except under a section of cards, and loading rows keep the room of the row buttons."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Conversation",
        "summary": "With look: 'messages' the messages fade at the top only behind a head."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "A menu with layout: 'bar' stands 9 px from its button and reaches 8 px past its end."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Popover",
        "summary": "width sets the width of a popover. A page section of large buttons has them 36 px high with the measured distances."
      }
    ]
  },
  {
    "version": "2.29.3",
    "build": 56,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Toolbar",
        "summary": "The bar over a file tree has its own size again: field and buttons 28 px high, 44 on a touch screen. Since 2.26.0 it was 32 and moved the rows below it down."
      }
    ]
  },
  {
    "version": "2.29.2",
    "build": 55,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings page",
        "summary": "The sentence of an empty page, such as No notes yet, has its full distance again. It stood about 18 px too high."
      }
    ]
  },
  {
    "version": "2.29.1",
    "build": 54,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "chat",
        "component": "Conversation",
        "summary": "With look: 'messages' a long conversation is ready as fast as without the look, and a bubble follows a text that changed."
      }
    ]
  },
  {
    "version": "2.29.0",
    "build": 53,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "chat",
        "component": "Profile head",
        "summary": "The picture and the name of the other party as one button, small over a conversation or large over a profile."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Conversation",
        "summary": "look: 'messages' shows a conversation between people: bubbles on both sides as wide as their longest line, the time between them, buttons beside a bubble and a head that stays over the messages."
      },
      {
        "kind": "new",
        "page": "forms",
        "component": "Symbol picker",
        "summary": "Choose the mark of a thing: emoji or icons, a search, a row of colours and a grid of symbols."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "layout: 'bar' shows the items in one line with a character (char) or glyph each, as reactions. rows: 'large' gives rows of 36 px."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Item list",
        "summary": "kind: 'feed' shows what happened, with a picture, a name and two lines each, in a narrow pane."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Page tabs",
        "summary": "look: 'pills' shows free pills of 32 px in the middle of the line."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Prompt box",
        "summary": "model: false leaves the model button out, and label names the text field."
      }
    ]
  },
  {
    "version": "2.28.0",
    "build": 52,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "runs",
        "component": "Log list",
        "summary": "errors puts the errors in front: a block above the lines that stays while they scroll or are filtered, each error with its part, note, count and one button (errorAction, onErrorAction). When an error leaves, the focus moves to the next one. A live log keeps following its newest line when its height changes; before, it could pause by itself."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Form field",
        "summary": "result shows what a check gave, passed, failed or working, with a mark in the place of the hint. It describes the control and is a polite live region, and a result no longer than the hint moves nothing."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings row",
        "summary": "result shows the same line in a row and describes its controls. controlBelow puts a second control under the first, each with a spoken name (controlLabel, controlBelowLabel)."
      },
      {
        "kind": "new",
        "page": "feedback",
        "component": "Code check",
        "summary": "A few large characters to compare with those on another device: selected as one word, spoken one by one, with a slot for the two answers. React form CodeCheck in react-status."
      }
    ]
  },
  {
    "version": "2.27.1",
    "build": 51,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "chat",
        "component": "Conversation",
        "summary": "With the look chat a closed tool row is 1 px higher, so the text around it keeps its place."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Item list",
        "summary": "size: 'small' shows files in a dialog or a side pane: rows of 50 px with a short rule between them."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialogs",
        "summary": "A search field takes the whole line when only icon buttons stand beside it."
      }
    ]
  },
  {
    "version": "2.27.0",
    "build": 50,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "An item can name a typed action with arguments: it carries them as data-action and data-args, and onSelect gets { action, args } after the ID. Items without them are unchanged."
      }
    ]
  },
  {
    "version": "2.26.0",
    "build": 49,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "navigation",
        "component": "ControlBar",
        "summary": "controlBar puts the controls above a table or a list in one bar: search field, selects, dates, segments, buttons and icon buttons get one height (28, 32 or 36 px), corner, edge, line of text and icon size, also when the bar wraps."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Toolbar",
        "summary": "A toolbar with a field, a select or a date in it gives all its controls the same height of 32 px."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "DataTable",
        "summary": "The controls in the toolbar and in the bulk bar have the same height of 32 px, also those that ask for the small size."
      }
    ]
  },
  {
    "version": "2.25.0",
    "build": 48,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "composer",
        "component": "PromptChips",
        "summary": "Chips in the message field for what goes with the next message, such as a note on a page or an error. Each chip has a body to press and its own cross. The host adds and removes chips without touching the text or the caret. A removal is spoken, and the focus moves to the next chip or back to the field. A double click on a cross removes one chip. Backspace in an empty field goes to the last chip, and a second Backspace removes it. Entry @remixxx/ui/prompt-chips, React form PromptChips in react-shell."
      },
      {
        "kind": "updated",
        "page": "composer",
        "component": "Composer",
        "summary": "New option chips takes a row of promptChips before the text. While it holds a chip, Send is on with an empty text and onSend gets ''. Without the option nothing changes."
      },
      {
        "kind": "updated",
        "page": "composer",
        "component": "PromptBox",
        "summary": "New option chips takes a row of promptChips above the text. A chip opens the one-row form and can be sent alone. Without the option nothing changes."
      }
    ]
  },
  {
    "version": "2.24.2",
    "build": 47,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings page",
        "summary": "spacing: 'group' on a section sets it 38 px below the one before, for sections that form one group. A page that starts with a text to write has a smaller description, and its fields stand a little further below. A search field in a section stands 1 px higher and has the measured fill in the dark theme."
      }
    ]
  },
  {
    "version": "2.24.1",
    "build": 46,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Segment bar",
        "summary": "fill: true makes equal parts in a filled track, as wide as the place there is."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialogs",
        "summary": "A panel with data-outline is an open frame that keeps the height --ui-panel-h while its content loads. A long centred title keeps off the close mark, and without a mark above it its weight is 500."
      }
    ]
  },
  {
    "version": "2.24.0",
    "build": 45,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "forms",
        "component": "Date range",
        "summary": "Choose a period with presets, a calendar for the first and last day, limits that say why a day cannot be chosen, and Cancel or Apply. In month calendars Shift with Page Up or Page Down now moves by a year."
      }
    ]
  },
  {
    "version": "2.23.0",
    "build": 44,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Diff of files",
        "summary": "Unchanged lines between changes load on a press, with Retry when loading fails. A file can start folded with the reason. Long paths can keep the file name whole. The header of a file goes to the previous and next change."
      }
    ]
  },
  {
    "version": "2.22.2",
    "build": 43,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings page",
        "summary": "A key binding has the measured fill in the dark theme."
      }
    ]
  },
  {
    "version": "2.22.1",
    "build": 42,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "panels",
        "component": "Form dialogs",
        "summary": "Fields have the measured text, a long text scrolls inside the space above and below it, and a field with an error shows its red edge also without focus."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialogs",
        "summary": "Filter chips have a soft fill. A search field on its own has larger text and a larger icon, and its icon buttons are quiet."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Accordion",
        "summary": "Everywhere, not only in dialogs: a framed group has softer lines, no line under its head, and a darker head in dark mode."
      }
    ]
  },
  {
    "version": "2.22.0",
    "build": 41,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Tab strip",
        "summary": "A tab can show that it asks or has something unread, and a failed tab has the red stop sign; the menu of hidden tabs shows the same signs, with a dot on its button. onMenu opens your own menu for a tab by right click or Shift+F10. The close button takes a press on 24 px, and --ui-tab-ink sets the colour of labels at rest. Words come from labels.asks, labels.unread and labels.hidden."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "Items can carry a mark: working, failed, asks or unread. A held key chooses nothing, and a quick click after opening chooses. A list that changes while it is open keeps its scroll place and stays in the window; opened again while it fades, it starts at the current choice."
      }
    ]
  },
  {
    "version": "2.21.0",
    "build": 40,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "Code editor",
        "summary": "codeEditor and CodeEditor edit a text file with line numbers. Undo, selection and input methods are those of the system. It reports unsaved changes, goes to a line, gives back its position, and keeps the line ends of the file. The host brings the colours through highlight, line by line. Import code-editor.css after ui.css."
      }
    ]
  },
  {
    "version": "2.20.1",
    "build": 39,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "chat",
        "component": "Composer dock",
        "summary": "In the dark theme a callout in the dock lets a little of what is behind it through, as measured. The light theme stays solid."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Conversation",
        "summary": "The arrow back to the end is larger, and the block of a command stands 1 px higher."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Markdown",
        "summary": "The numbers of a list stand 5 px further from their text; the text stays where it was."
      }
    ]
  },
  {
    "version": "2.20.0",
    "build": 38,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "Terminal",
        "summary": "A surface for a process the host runs: 16, 256 and true colors, full-screen programs, a bounded number of kept lines, selection and copy as text, and a written way out for the keyboard. DOM factory in @remixxx/ui/terminal and Terminal in @remixxx/ui/react-shell. Old output can be written again as a replay, which answers nothing to the process."
      }
    ]
  },
  {
    "version": "2.19.2",
    "build": 37,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "wizard",
        "component": "Wizard",
        "summary": "The list of steps scrolls to the current step. When the focused button is taken away, focus moves to the main button. Content that moves to another step is kept."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Pane group",
        "summary": "In a low pane the upper edge takes a drop below the tab row. An item dropped in a group inside a pane is dropped once."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Tab strip",
        "summary": "A tab held just outside its row shows no drop marker, because a release there only reorders. Drag events say so with home: true."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Parts that follow their own width",
        "summary": "Wizard, column list, fact list, log list, item list, page, directory, site preview, settings page, data table and a window with data-window-controls fill a flex row and a centred container. A width you set wins."
      }
    ]
  },
  {
    "version": "2.19.1",
    "build": 36,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Item list",
        "summary": "In a narrow table the names of the columns show while one has the focus. The sorted column says its order by itself; change the words with sortedBy in setLabels."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Spotlight",
        "summary": "Clear lines in forced colours."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Nav item",
        "summary": "With beside, a long name ends before the actions while they show, and the row has no fill under the pointer."
      }
    ]
  },
  {
    "version": "2.19.0",
    "build": 35,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "Preview frame, pins and anchored card",
        "summary": "previewFrame shows a running page scaled to the room it has, says the scale and reports its exact place for a native view. pin has three looks: ready, sent and gone. anchorCard stays beside a point and inside its container."
      },
      {
        "kind": "new",
        "page": "buttons",
        "component": "Segment bar",
        "summary": "segmentBar is one choice among icons, or among words with a sign and a count. Each segment speaks its value, and the arrows move the choice."
      },
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Status block",
        "summary": "strip makes it one line above or below a pane, with its buttons at the end."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "IconButton",
        "summary": "The mark takes the tone running: a green dot for something hidden that is still at work."
      }
    ]
  },
  {
    "version": "2.18.2",
    "build": 34,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "collections",
        "component": "Item list",
        "summary": "The widths of columns reach their cells. Rows can be chosen with a pointer on a narrow page and on a touch screen."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Search picker, sort list, diff lines, settings in React",
        "summary": "Text for screen readers stays in its pane, so the page around it does not scroll."
      }
    ]
  },
  {
    "version": "2.18.1",
    "build": 33,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings page",
        "summary": "Rows have their measured height, so long pages stay on the pixel."
      }
    ]
  },
  {
    "version": "2.18.0",
    "build": 32,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "forms",
        "component": "Settings group",
        "summary": "Rows of a settings page under a heading that opens and closes, alone or controlled by the host. Closing keeps what the rows hold."
      },
      {
        "kind": "new",
        "page": "forms",
        "component": "Settings output",
        "summary": "The answer of a check or a command under its row, with a copy button, a message and actions. A selection stays while text is added at the end."
      },
      {
        "kind": "new",
        "page": "feedback",
        "component": "Badge with a dot",
        "summary": "The option dot shows a state beside a control as a dot in the color of its tone, with the text in the ink color. Under the title of a settings page it is a filled pill."
      }
    ]
  },
  {
    "version": "2.17.2",
    "build": 31,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialogs",
        "summary": "The dim behind a dialog and a viewer has the exact strength, fields are solid, and a box of long text lets the glass through."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Form dialogs",
        "summary": "A select in a row looks like the value buttons beside it, and a button stays marked while its menu is open. On a narrow window a search field makes room for the button beside it."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu",
        "summary": "A list that is cut opens at its checked item, and the keyboard starts there."
      }
    ]
  },
  {
    "version": "2.17.1",
    "build": 30,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "controls",
        "component": "Settings page",
        "summary": "Labels of buttons and dropdown buttons have the measured weight, so their widths match."
      }
    ]
  },
  {
    "version": "2.17.0",
    "build": 29,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "Page of a new tab",
        "summary": "tabLauncher takes page: a search field, a tile for each kind, results in their place and full keyboard control. place: 'top' is a denser page."
      },
      {
        "kind": "new",
        "page": "runs",
        "component": "Empty page",
        "summary": "emptyState takes size: 'page' for a window body with nothing to show, also over a composer dock. EmptyState in React takes size too."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "SearchField",
        "summary": "size: 'large' is the filled field in the middle of a page. glyph: false leaves out the icon and --ui-search-height sets the height."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "File tree",
        "summary": "Files show a coloured mark for their type, and names have a regular weight. glyph still shows a line icon."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Diff of files",
        "summary": "The head of a file shows the coloured mark of its type."
      },
      {
        "kind": "updated",
        "page": "composer",
        "component": "ComposerDock",
        "summary": "In a narrow pane a callout puts its buttons under the text, and long button names wrap."
      }
    ]
  },
  {
    "version": "2.16.4",
    "build": 28,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "composer",
        "component": "Composer",
        "summary": "The open panel follows the composer when a pane or window changes width, and stands on whole pixels, so its text is sharp."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Conversation",
        "summary": "Headings and tables stand on their measured lines; wrapped lines in a table have more room."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Markdown view",
        "summary": "look 'chat' sets a document like an answer in a conversation, for a page beside a chat. In a file, a link stays on one line where it fits."
      }
    ]
  },
  {
    "version": "2.16.3",
    "build": 27,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Dropdown buttons",
        "summary": "In a light theme they show only their edge."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Search field of the sidebar",
        "summary": "Its edge is quieter in a light theme."
      }
    ]
  },
  {
    "version": "2.16.2",
    "build": 26,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "chat",
        "component": "Thread and Markdown view",
        "summary": "A paragraph with inline code keeps the extra height that the code needs in its first and last line."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Tree",
        "summary": "The arrows of folders stand on the measured place."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Tab strip",
        "summary": "Smaller close mark, round buttons and more room at the end of the row."
      }
    ]
  },
  {
    "version": "2.16.1",
    "build": 25,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Status block",
        "summary": "In narrow rows and with a progress bar the title stands on the line of its spinner."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Column list",
        "summary": "In narrow lists of thousands of rows the buttons stay on one line inside their row."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Focus in menus and search fields",
        "summary": "A ring marks the current row and field when more contrast is asked for."
      },
      {
        "kind": "new",
        "page": "changelog",
        "component": "latest.json",
        "summary": "The newest version, its package and its changes in one file, for the apps that use the library."
      }
    ]
  },
  {
    "version": "2.16.0",
    "build": 24,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "collections",
        "component": "Page and item list",
        "summary": "One page of an app with its title, tools and tabs, and its things one per row: as files, as a table or as an outline that opens."
      },
      {
        "kind": "new",
        "page": "collections",
        "component": "Column list",
        "summary": "Rows with several values that hold links and buttons, open, fold, sort and can be chosen. In a narrow place they stack."
      },
      {
        "kind": "new",
        "page": "chat",
        "component": "Resource card",
        "summary": "One result to open, such as a file, a site or a page of the browser, with its buttons."
      },
      {
        "kind": "new",
        "page": "runs",
        "component": "Log list",
        "summary": "Log lines with time, level and part, live or paused with a count of new lines."
      },
      {
        "kind": "new",
        "page": "collections",
        "component": "List foot",
        "summary": "How much of a list is shown, and a button for more."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Conversation",
        "summary": "A conversation with an assistant has quiet links, files by name and code on a large card. Code can wrap and ask for a preview."
      },
      {
        "kind": "updated",
        "page": "runs",
        "component": "Step list",
        "summary": "Steps can be planned with numbers and have room for more under them. A stopped step shows a filled square."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Radio group",
        "summary": "An option can have a button at its end."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Fields",
        "summary": "Number fields take decimals, and a form field can be a time."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar",
        "summary": "The list fades at its edges, a row can have actions beside it, and the window bar works without a sidebar."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Search window",
        "summary": "The field, the tabs and the tools stand at their exact places."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Empty state",
        "summary": "A large form for the first page of a feature."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Buttons and selects",
        "summary": "A button can read as an action in a sentence. A select can be as wide as its choice."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Page tabs",
        "summary": "Tabs can belong to a panel by its ID, so a screen reader connects the two."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Diff lines",
        "summary": "Long lines can wrap, and their numbers get stronger when more contrast is asked for."
      },
      {
        "kind": "updated",
        "page": "composer",
        "component": "Prompt box",
        "summary": "A model that cannot change shows a lock and says why, an empty draft can start a talk, and the host can put controls after the + button."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Styles",
        "summary": "Every rule is found by its last part, so the browser does less work when a page changes."
      }
    ]
  },
  {
    "version": "2.15.0",
    "build": 23,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "menus",
        "component": "Menu",
        "summary": "One menu on a button or at the pointer, with groups, check marks, descriptions, notes, colors, shortcuts, submenus, search and a busy state."
      },
      {
        "kind": "new",
        "page": "navigation",
        "component": "Search picker",
        "summary": "A field that filters, with the rows found and commands under it. It searches 30,000 items in a keystroke."
      },
      {
        "kind": "new",
        "page": "collections",
        "component": "Directory",
        "summary": "A directory shows things to browse and open, such as plugins, skills or templates, and the page of one entry."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Breadcrumbs",
        "summary": "In the bar of a window the steps before the current page are quiet."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Fact list",
        "summary": "In a settings section the labels have a column of their own and a line stands between the rows."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Notices and callouts",
        "summary": "A notice can have a title and actions. A callout can be a warning or an error, have a second line and be closed."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Radio group",
        "summary": "An option can be locked and say why, and can show more controls when it is chosen."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Masked field",
        "summary": "A saved secret never reaches the page. It can only be replaced."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Popover",
        "summary": "A popover can stay open beside your work, and can line up with the start of its button."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Quotes in a conversation",
        "summary": "Quotes have full-strength text beside a rounded bar."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings rows",
        "summary": "Titles, descriptions, rows and the lines between them stand at their exact places."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Rows in a dialog",
        "summary": "The label of a row outside a panel keeps the normal letter spacing, so long texts break where they should."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "File tree",
        "summary": "The row under the pointer is easier to see."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Status marks",
        "summary": "A failed row and an error message show a filled stop sign. A status can be paused, unknown or off."
      }
    ]
  },
  {
    "version": "2.14.0",
    "build": 22,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar section",
        "summary": "Sections with small rows show what belongs to a page, such as outputs and sources."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar row",
        "summary": "The pointer brings out the buttons of a row and no longer fills it. The open row keeps its fill."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialog",
        "summary": "A dialog over a part of the page is solid."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings table",
        "summary": "A table can stand without a frame, with rows as high as their content."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings callout",
        "summary": "A callout on a settings page has a thin frame."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "Light appearance",
        "summary": "The sidebar, the open row and your own messages are paler."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Radio group",
        "summary": "The label of a group can be a heading, so a long list of groups can be read by its headings. In a grouped list the focus ring is whole."
      }
    ]
  },
  {
    "version": "2.13.0",
    "build": 21,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "composer",
        "component": "Composer dock",
        "summary": "A new chat can stand in the middle of the pane, right under its greeting."
      },
      {
        "kind": "updated",
        "page": "composer",
        "component": "Composer",
        "summary": "With compact row the composer is one row that opens to two when the text needs it."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar section",
        "summary": "Rows can stand close under the title."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Headings in a conversation",
        "summary": "Headings have three sizes, and a table keeps its distance from its heading."
      },
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "Markdown view",
        "summary": "Show a Markdown file as a page to read. Links only report to the host, and a button copies the source. Copy markdown.css too if you copy single files."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Message field under a long text",
        "summary": "A field of several lines in the footer of a dialog with a bar is a filled pill with a round button. A field of several lines with a button inside stays within a narrow window."
      }
    ]
  },
  {
    "version": "2.12.0",
    "build": 20,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "File tree",
        "summary": "Show the folders and files of a project, open and close them, and move through them with the arrow keys."
      },
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "Diff of files",
        "summary": "Show the changes of several files, each with its name and counts. A copy leaves the line numbers out."
      },
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "Code view",
        "summary": "Show a file with line numbers."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "Text weights",
        "summary": "Chrome no longer thickens text by itself for weights that lie between two cuts of a font. In WebKit, labels, rows and dividers that should not be selected stay unselected."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Rows in a form dialog",
        "summary": "A button inside a panel of a form dialog is one whole row: its name first, then its detail and the arrow at the end. The detail of a button can be a text or an element, such as a word with an icon."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Closer dialogs",
        "summary": "Value buttons, the head of a gallery with tabs, and lists of texts with a button at the end have the measured widths and heights."
      }
    ]
  },
  {
    "version": "2.11.0",
    "build": 19,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "updated",
        "page": "forms",
        "component": "Scrolled settings page",
        "summary": "The content of a settings page ends 20 above the place of the title when it scrolls, so nothing passes under the controls of the window. Tab and Shift+Tab bring a row clear of that edge and of a bar that stays."
      },
      {
        "kind": "updated",
        "page": "composer",
        "component": "Composer",
        "summary": "The weight of the text and the place of its lines are finer. The text field is named by its placeholder, and an entry of a menu is read with its description and shortcut."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Section buttons",
        "summary": "The buttons of a section that folds appear with the pointer or the focus, like those of a row. They follow the heading instead of sitting in it, so its name stays the title."
      },
      {
        "kind": "new",
        "page": "collections",
        "component": "Sort list",
        "summary": "Let the user choose which rows show and in which order, with the pointer or the arrow keys. In a dialog with the option over it stands on the part of the page it changes."
      },
      {
        "kind": "new",
        "page": "collections",
        "component": "Card grid",
        "summary": "Let the user choose by a picture: templates, models or themes. Each card has a name, a word on its kind and room for a menu."
      },
      {
        "kind": "updated",
        "page": "panels",
        "component": "Dialog look",
        "summary": "An ordinary dialog lets a little of the page through and groups its rows in a box. New options: note, cover, bar, align, padding, gap, headGap, footGap and over. A dialog that is taller than the window stays inside it, and its body scrolls."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Longer fields",
        "summary": "A form field takes several lines with rows and shows code in a font of fixed width. A press anywhere in its frame reaches the input."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Smaller parts",
        "summary": "stack puts parts below each other with one gap. Cells of dataTable can be elements, and a column can have a width or a name that is only spoken. callout works without an icon or a title and rangeField without its number. accordion has framed for a list with a frame. pageTabs takes the panel it switches and is then a list of tabs, and separated sets a segment apart."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "What a host may have to adjust",
        "summary": "Check dialogs that set colours, padding or text sizes of their own for panels, setting rows, tables, callouts, radio groups or lists inside them: these parts now have a look of their own in a dialog. Import sort-list.css for the sort list and card-grid.css for the card grid."
      }
    ]
  },
  {
    "version": "2.10.0",
    "build": 18,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "composer",
        "component": "Panel while typing",
        "summary": "promptBox lists entries when the user types a sign at the start of a word: suggest: { '/': commands, '@': findFiles }. They filter as the user types. Up and Down move, Enter or Tab chooses, Escape closes, and the text keeps the focus. A list can come from a function that answers later."
      },
      {
        "kind": "new",
        "page": "composer",
        "component": "Your own lists in the composer",
        "summary": "add, approvals, models and levels fill the menus of promptBox. An entry can have a colour, a description, words at the end of its row, a check mark, a group, or a list of its own. fast adds a switch for fast answers to the effort menu."
      },
      {
        "kind": "new",
        "page": "chat",
        "component": "Bar over a file",
        "summary": "Give a button the tone capsule and join a button with its arrow: buttonGroup(label, items, { joined: true }). popover takes header: false, align and gap."
      },
      {
        "kind": "new",
        "page": "chat",
        "component": "Copy a diff",
        "summary": "labels.copyDiff puts a copy button at a diff in a thread. under: 'composer' ends the messages at the bar, which then has a line."
      },
      {
        "kind": "new",
        "page": "forms",
        "component": "Settings table and usage bar",
        "summary": "Put controls in the cells of settingsTable. Its first column stays in place and arrows bring the columns that do not fit. settingsUsage shows what takes how much as one bar with its parts below."
      },
      {
        "kind": "new",
        "page": "forms",
        "component": "Closer sections and equal controls",
        "summary": "Set rows: 'compact' on one section when only its rows are 61 high. spacing: 'close' sets a section 16 below the one before it, and on a page all sections 24 apart. Set controlWidth on rows whose controls stand below each other. settingsText takes buttons at the end of its line, and tone: 'lead' sets the opening text of a page in full ink."
      },
      {
        "kind": "new",
        "page": "controls",
        "component": "Quieter words in a button",
        "summary": "Give button a detail, such as '(default)'. It follows the text in the secondary color and is cut short first."
      },
      {
        "kind": "new",
        "page": "forms",
        "component": "A page that is only a text",
        "summary": "Set plain: true on textEditor for an editor without a frame. settingsPage draws no head when it has no title, and settingsHeader keeps the word Back beside a trail of one page."
      },
      {
        "kind": "new",
        "page": "forms",
        "component": "Page tabs that stay in view",
        "summary": "The tabs of settingsPage stay under its title while the page scrolls. Give a search field after them and it stands at the end of their line. Set truncate on a row when its title is a text that a person wrote: it keeps one line."
      },
      {
        "kind": "new",
        "page": "icons",
        "component": "Pencil",
        "summary": "pencil changes a value in its place. edit, the pencil on a sheet, still starts a new text.",
        "icons": [
          "pencil"
        ]
      },
      {
        "kind": "new",
        "page": "icons",
        "component": "Reset",
        "summary": "reset brings back the first value.",
        "icons": [
          "reset"
        ]
      },
      {
        "kind": "updated",
        "page": "composer",
        "component": "Effort slider",
        "summary": "The part up to the thumb is blue and each step has a dot. Only the highest step keeps its own colours. A step shows a line of text only when it has a hint."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Diffs and tool rows",
        "summary": "Code in a diff is 12 px, and the arrow of a tool row stands right after its text."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "Hosts of promptBox",
        "summary": "promptBox no longer brings example models, commands and plugins. Pass models, add and suggest, or its menus offer only files, folders and the effort. onAction can now report 'pick' with an entry and 'fast' with true or false."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Filter chip without an icon",
        "summary": "Pass { glyph: null } as the fourth argument of chip for a filter that is only a word, or another icon name instead of the tag."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Controls in settings",
        "summary": "Buttons and dropdowns in a row are 28 high with a corner of 10 and regular type. Fields are 36 high and filled, number fields 28. A slider is a thin line with a white thumb. Page tabs and filter chips have their own look. In the color mode picker, System shows the left half of both windows."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "List row with an avatar",
        "summary": "The name beside an avatar stands at the same height in WebKit and Chrome. It has a label box now, like the text of a row with an end mark."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "What a host may have to adjust",
        "summary": "Fields in settings rows are 224 wide: set controlWidth on the row for another width. Remove your own heights, corners and type from buttons and fields on settings pages. A paragraph after rows now has a rule above it, like a row."
      }
    ]
  },
  {
    "version": "2.9.0",
    "build": 17,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "chat",
        "component": "Conversation thread",
        "summary": "Fold finished work under one line with a group, and show changed files with their totals and your buttons. A note is one line between two rules."
      },
      {
        "kind": "new",
        "page": "chat",
        "component": "Messages in a thread",
        "summary": "Messages take a separator with a time and the place they came from. A long message of the user shows two lines and Show more. Tables can be copied or opened large. A rail at the edge leads to each message of the user."
      },
      {
        "kind": "new",
        "page": "chat",
        "component": "Long conversations",
        "summary": "The thread asks for older messages near its start, and keeps room for a bar above and a composer below with under."
      },
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "Search palette",
        "summary": "A tab of spotlight can list several groups and have its own placeholder, a line for the empty tab and controls beside the tabs. onQuery and update let the host search: new results keep the text, the open tab and the marked row. busy shows that a search runs, and resizable: false fixes the size."
      },
      {
        "kind": "updated",
        "page": "chat",
        "component": "Loading of a thread",
        "summary": "A thread fetches diffs, changed files, the rail and long blocks when it first needs them. The first load of a thread is 27.6 KB gzip as single files. It was 32.6."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Sidebar footer",
        "summary": "The first button of the footer stands at the left with its avatar, with a menu around it or not. Before, a plain button stood in the middle."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "What a host may have to adjust",
        "summary": "Table columns in a thread are 128 to 256 px wide, and a table that does not fit scrolls. Lists are indented by 28 and 33 px. The line under an older message, with its hint, shows only with the pointer or the focus: put what must stay visible into a note part. In spotlight, Tab goes through the controls of a tab before it opens the next tab, and a hint follows the title of its row. Only the project of a chat still stands at the end."
      }
    ]
  },
  {
    "version": "2.8.0",
    "build": 16,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "forms",
        "component": "Settings page with slots",
        "summary": "Build a page with buttons in its header, tabs, a bar that stays in view, section descriptions, icons, warnings, key bindings and rows that open something: settingsPage, settingsHeader, settingsSection, settingsRow and settingsText of the settings entry."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Settings rows and sections",
        "summary": "Rows of settingsPage are 69 px high with a one-line hint, 45 with a title and a switch and 52 with a title and a button. Before, all were 61. Their text keeps a column of 584 px instead of 716, and sections stand 40 px apart. The preferences view keeps its closer rows."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "What a host may have to adjust",
        "summary": "Import settings.css after ui.css for the settings entry. Check settings pages that set row padding of their own, a fixed height or a scroll position. For the old row heights pass rows: 'compact' to settingsPage of the settings entry, or set data-rows=\"compact\" on the element that settingsPage of the main entry returns. data-typography=\"overview\" does nothing any more: its roomier rows are the default."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "Correction to the notes of 2.7.0",
        "summary": "The thread and tab-strip entries work since 2.7.0. Only menu, code-editor, diff, tree and terminal hold declarations without code."
      }
    ]
  },
  {
    "version": "2.7.0",
    "build": 15,
    "date": "2026-12-22",
    "changes": [
      {
        "kind": "new",
        "page": "collections",
        "component": "Virtual list",
        "summary": "Show long lists with only the rows in view. It has keyboard rows, selection of one or several rows, tree rows and rows that arrive in pages."
      },
      {
        "kind": "new",
        "page": "wizard",
        "component": "Wizard",
        "summary": "Lead through steps while the host runs the work. It shows progress, an error with a retry, and steps that can be skipped."
      },
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "Pane group",
        "summary": "Split a view into panes that resize, fold away and keep their content. The host saves the layout as plain data."
      },
      {
        "kind": "new",
        "page": "panels",
        "component": "Dialog and drawer",
        "summary": "Open a dialog with a description, a footer and a busy state, or a drawer on either edge. They dim the page less than dialog(title, ...children) does."
      },
      {
        "kind": "new",
        "page": "panels",
        "component": "Confirmation",
        "summary": "Ask before an action and wait for the answer. A typed phrase can guard it. A refused action keeps it open with the message."
      },
      {
        "kind": "new",
        "page": "panels",
        "component": "Viewer",
        "summary": "Show one picture or a wide table over the page, with zoom, a way to the next one and buttons of the host."
      },
      {
        "kind": "new",
        "page": "forms",
        "component": "Form field",
        "summary": "Put a label, a hint and the error of the host around an input or a control of your own."
      },
      {
        "kind": "new",
        "page": "feedback",
        "component": "Toasts",
        "summary": "Show messages from one store for the document. A toast is replaced by its ID, the stack has a limit, and toasts stay above dialogs."
      },
      {
        "kind": "new",
        "page": "feedback",
        "component": "Tooltip",
        "summary": "Describe a control on hover and on keyboard focus, with an optional shortcut. The control is not wrapped."
      },
      {
        "kind": "new",
        "page": "chat",
        "component": "Conversation thread",
        "summary": "Show a conversation that streams: Markdown, code, commands with output, tool calls, diffs and pictures. Only what changed is drawn, messages off screen cost nothing, and the view keeps its place."
      },
      {
        "kind": "new",
        "page": "workspace-kit",
        "component": "Tab strip",
        "summary": "Open, close and move tabs that keep their content. Tabs that do not fit go into a menu, and a tab can be dropped on another pane."
      },
      {
        "kind": "new",
        "page": "feedback",
        "component": "Status block",
        "summary": "Say what happened, what is still fine and what comes next, with buttons, progress and a closed log."
      },
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Progress with Stop",
        "summary": "Show amounts, time left and Stop. It says so when the total or the time is not known yet."
      },
      {
        "kind": "new",
        "page": "runs",
        "component": "Log and step list",
        "summary": "Open a long log on demand, search it and copy it. Show the steps of a job with a mark, a color and a spoken word for each state."
      },
      {
        "kind": "new",
        "page": "controls",
        "component": "Action bar",
        "summary": "Keep the buttons of a page at its lower edge, with the reason why the main one is locked."
      },
      {
        "kind": "new",
        "page": "runs",
        "component": "Fact list and spinner",
        "summary": "Rows of a label, a value and a small action, and a busy mark that always has a spoken name."
      },
      {
        "kind": "new",
        "page": "guide",
        "component": "Words and language",
        "summary": "Set the built-in words of dialogs, confirmations and toasts in one place with setLabels."
      },
      {
        "kind": "new",
        "page": "guide",
        "component": "React forms",
        "summary": "Import VirtualList, Wizard and PaneGroup from react-shell. Import Dialog, ConfirmDialog, FormField, Toaster and Tooltip from react-dialogs. React renders the same definition as the DOM form."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "Smaller React imports",
        "summary": "The React forms are marked as free of side effects, so a bundler can drop the components that an app does not import. Pages that load the files directly are unchanged."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "What a host may have to adjust",
        "summary": "Import the style file of each new entry after ui.css: dialog.css, form-field.css, tooltip.css, wizard.css, pane-group.css or virtual-list.css. Check your own styles on sidebar rows, icons, segmented controls, switches and large buttons. The entries thread, menu, code-editor, diff, tree, terminal and tab-strip hold declarations only and do not work yet."
      },
      {
        "kind": "new",
        "page": "navigation",
        "component": "Window and sidebar parts",
        "summary": "Build a window with appWindow, navList, navSection, navGroup, navItem, navScroll, searchField, avatar, dot, spacer and cluster."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "NavRow",
        "summary": "Add a second line, a mark at the end and an accessible name. The row no longer carries the button class, so restyle it through r-nav."
      },
      {
        "kind": "updated",
        "page": "navigation",
        "component": "Window buttons",
        "summary": "A sidebar keeps space for the window buttons only when the host sets data-window-controls on the window. Set it where the page lies under the buttons."
      },
      {
        "kind": "new",
        "page": "composer",
        "component": "Greeting, callout and composer dock",
        "summary": "Compose an empty thread from greeting, callout and composerDock. The prompt box takes a rail of controls on its upper edge."
      },
      {
        "kind": "new",
        "page": "forms",
        "component": "Settings page parts",
        "summary": "Use settingsPage, settingsSection, modePicker and colorWell on their own. The preferences view is built from them."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Switch",
        "summary": "The switch is 32 by 20 px with a 16 px knob."
      },
      {
        "kind": "updated",
        "page": "buttons",
        "component": "Buttons and segmented control",
        "summary": "The segmented control has no track: the chosen segment has a fill and a full-strength label. Large buttons are at least 40 px high. The tones pill and well are new, with 13 px text at regular weight."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Menu and select",
        "summary": "Lists are placed with CSS anchors where the engine has them. The new align option keeps a list at the end of its trigger."
      },
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Notice",
        "summary": "An error notice is announced as an alert. A warning notice shows the warning sign."
      },
      {
        "kind": "updated",
        "page": "feedback",
        "component": "Toaster of the React entry",
        "summary": "toast and Toaster of @remixxx/ui/react now use the shared store. Eight toasts show at once and the next ones wait."
      },
      {
        "kind": "updated",
        "page": "colors",
        "component": "Tokens",
        "summary": "New tokens name the ink strengths, hairlines, surfaces, dialog and drawer sizes, the dim behind a dialog and the motion times."
      },
      {
        "kind": "updated",
        "page": "typography",
        "component": "Text position",
        "summary": "Text of 14 and 18 px is placed by one shared rule where the engine supports text-box. Older engines keep the plain line."
      },
      {
        "kind": "updated",
        "page": "colors",
        "component": "More contrast",
        "summary": "When the system asks for more contrast, soft text and the warm color become stronger. In the dark theme the effort label (4.3:1) and the full access label (3.2:1) keep their usual, softer color otherwise."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Command menu",
        "summary": "Spotlight is named Command menu and can show categories as tabs that the host fixes. Items can carry hidden keywords, so search finds a page by a word it does not show."
      },
      {
        "kind": "new",
        "page": "icons",
        "component": "Redrawn icons",
        "summary": "The icons are redrawn on one grid with a thinner stroke. These 15 names are new. iconPath and iconAttrs give the drawing to renderers without a document.",
        "icons": [
          "arrowLeft",
          "arrowUpRight",
          "panelRightClosed",
          "spark",
          "chat",
          "pullRequest",
          "apps",
          "plug",
          "userCircle",
          "gauge",
          "shieldCode",
          "face",
          "paw",
          "shortcut",
          "key"
        ]
      }
    ]
  },
  {
    "version": "2.6.0",
    "build": 14,
    "date": "2026-12-20",
    "changes": [
      {
        "kind": "new",
        "page": "navigation",
        "component": "WindowBody",
        "summary": "Round the content surface alongside a docked sidebar and use the full width when the sidebar closes."
      },
      {
        "kind": "new",
        "page": "menus",
        "component": "Dropdown",
        "summary": "Open grouped menus with typeahead, selected items and keyboard navigation."
      },
      {
        "kind": "new",
        "page": "panels",
        "component": "Drawer",
        "summary": "Keep focus in the active side panel and return to the trigger after closing."
      },
      {
        "kind": "new",
        "page": "feedback",
        "component": "Notifications and loading",
        "summary": "Update a message by ID and announce status, errors and loading states."
      },
      {
        "kind": "new",
        "page": "navigation",
        "component": "Choices and shortcuts",
        "summary": "Use keyboard navigation for tabs, radio groups and command search."
      },
      {
        "kind": "new",
        "page": "controls",
        "component": "Date range controls",
        "summary": "Combine date presets and host calendars with shared actions."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "AreaChart",
        "summary": "Choose how to display missing readings for each series."
      },
      {
        "kind": "new",
        "page": "icons",
        "component": "Workspace icons",
        "summary": "Identify navigation, devices, filters and sharing with 14 additional glyphs.",
        "icons": [
          "signOut",
          "robot",
          "share",
          "smartphone",
          "tablet",
          "chevronsUpDown",
          "menu",
          "network",
          "repeat",
          "lightning",
          "pieChart",
          "filterOff",
          "doubleCheck",
          "playCircle"
        ]
      }
    ]
  },
  {
    "version": "2.5.2",
    "build": 13,
    "date": "2026-12-20",
    "changes": [
      {
        "kind": "updated", "page": "examples", "component": "Account popover",
        "summary": "Align the account actions and keep the appearance options inside Preview while scrolling and resizing."
      },
      {
        "kind": "updated", "page": "examples", "component": "Gallery sidebar",
        "summary": "Align the Remixxx UI logo and name with the toolbar controls in short and tall windows."
      }
    ]
  },
  {
    "version": "2.5.1",
    "build": 12,
    "date": "2026-12-20",
    "changes": [
      {
        "kind": "new", "page": "collections", "component": "React Table",
        "summary": "Use native captions, row groups, sort buttons and interactive rows with compact or wrapped cells."
      },
      {
        "kind": "new", "page": "monitoring", "component": "Ring and Area",
        "summary": "Show a compact percentage ring or a filled trend in a metric tile."
      },
      {
        "kind": "new", "page": "monitoring", "component": "AreaChart and ResourceAreas",
        "summary": "Plot independent resource histories with optional dual axes and gaps for missing samples."
      },
      {
        "kind": "new", "page": "monitoring", "component": "GroupedColumns and WorkloadBars",
        "summary": "Compare side-by-side values for jobs, images, GPU minutes and errors on each machine."
      },
      {
        "kind": "updated", "page": "examples", "component": "Link button",
        "summary": "Open root-relative dashboard routes on the local Tauri host."
      }
    ]
  },
  {
    "version": "2.5.0",
    "build": 11,
    "date": "2026-12-20",
    "changes": [
      {
        "kind": "updated",
        "page": "colors",
        "component": "Theme colors",
        "summary": "Apply the selected light or dark palette inside a dashboard even when the compiled site uses the opposite system theme."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "React adapters",
        "summary": "Reuse filters, page tabs, charts, tables and settings rows in React. Empty states include their title and hint during server rendering."
      },
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Progress bar",
        "summary": "Use a labeled progress track in tables, with the same values as progress rows."
      },
      {
        "kind": "updated",
        "page": "monitoring",
        "component": "Sparkline and status",
        "summary": "Display session counts as bars and render status pills, tiles and progress during server rendering."
      },
      {
        "kind": "new",
        "page": "icons",
        "component": "Dashboard icons",
        "icons": ["eyeOff", "star", "unlink", "heart", "thumbUp", "thumbDown"],
        "summary": "Added visibility, favorite, unlink, engagement and rating controls."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Dashboard examples",
        "summary": "Try eight examples for navigation, data, logs and settings."
      },
      {
        "kind": "new",
        "page": "collections",
        "component": "Page tabs",
        "summary": "Switch sections using segments or a compact menu when space is limited."
      },
      {
        "kind": "new",
        "page": "monitoring",
        "component": "Stacked meter",
        "summary": "Compare allocations with labeled segments."
      },
      {
        "kind": "new",
        "page": "runs",
        "component": "Log viewport",
        "summary": "Append text without rebuilding the log view or replacing its scroll container."
      },
      {
        "kind": "updated",
        "page": "controls",
        "component": "Text editor",
        "summary": "Use compact multiline fields with a placeholder and row count."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Sparse lines",
        "summary": "Plot irregular samples and show two scales on the same chart."
      },
      {
        "kind": "updated",
        "page": "examples",
        "component": "Color picker and accordion",
        "summary": "Name preset colors and compose tool labels with DOM nodes."
      },
      {
        "kind": "updated",
        "page": "collections",
        "component": "Data table and tab strip",
        "summary": "Filter mounted rows without rebuilding the table, keep server order when requested and support tabs on local HTTP hosts."
      }
    ]
  },
  {
    "version": "2.4.3",
    "build": 10,
    "date": "2026-12-20",
    "changes": [
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Spotlight",
        "summary": "Refined result icons, group headings, shortcut keys and filter spacing in both themes."
      },
      {
        "kind": "updated",
        "page": "workspace",
        "component": "Files",
        "summary": "Adjusted the tab and toolbar controls, file tree spacing, file icons, code wrapping and Python highlighting."
      },
      {
        "kind": "updated",
        "page": "reference",
        "component": "Measurements",
        "summary": "Compare Spotlight and Files at 2\u00d7 with the previous release and see which themes have a Mac reference."
      }
    ]
  },
  {
    "version": "2.4.2",
    "build": 9,
    "date": "2026-12-20",
    "changes": [
      {
        "kind": "updated",
        "page": "workspace",
        "component": "Files, New tab and Page",
        "summary": "Align the chat and tab dividers at one physical pixel on Retina displays. Match the split border in dark mode."
      },
      {
        "kind": "updated",
        "page": "reference",
        "component": "Measurements",
        "summary": "Compare 19 Mac views against 2.4.1 and 2.4.2. Check the exact positions of the Spotlight and Files dividers."
      }
    ]
  },
  {
    "version": "2.4.1",
    "build": 8,
    "date": "2026-12-20",
    "changes": [
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Spotlight",
        "summary": "Start with two quick actions, five chats and two files. Search all categories, including text and people."
      },
      {
        "kind": "updated",
        "page": "workspace",
        "component": "Files and New tab",
        "summary": "Open a file alongside two tabs, resize the tree and switch panes on narrow screens. Increased shortcut contrast."
      },
      {
        "kind": "updated",
        "page": "workspace",
        "component": "Summary and account menus",
        "summary": "Review draft sources and project files in Summary. Find shortcuts and examples in the account menu."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "PromptBox",
        "summary": "Refined the spacing, selection marks and contrast in the attachment, approval, model and effort menus."
      },
      {
        "kind": "updated",
        "page": "examples",
        "component": "Question and reply",
        "summary": "Use Question in Spotlight to reply or skip without losing a draft, including in a split workspace."
      },
      {
        "kind": "updated",
        "page": "settings",
        "component": "Appearance",
        "summary": "Aligned theme cards, section dividers and controls in the settings view."
      },
      {
        "kind": "updated",
        "page": "reference",
        "component": "Measurements",
        "summary": "Compare 19 Mac views with two web builds, including detailed scores for Spotlight and Files."
      }
    ]
  },
  {
    "version": "2.4.0",
    "build": 7,
    "date": "2026-12-20",
    "changes": [
      {
        "kind": "new",
        "page": "examples",
        "component": "Composer with model and file",
        "summary": "Send a draft with its selected profile and attachment."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Tool permission",
        "summary": "Review the requested scope and return one decision."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "File change review",
        "summary": "Read and accept or discard a proposed change."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Dictation draft",
        "summary": "Preview a transcript and insert it into a draft."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Answer with sources",
        "summary": "Inspect an answer and choose a source."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Conversation tree",
        "summary": "Collapse a branch and select a conversation."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Execution target",
        "summary": "Select a local or remote destination."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Project budget",
        "summary": "Show spend and choose what happens at the limit."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Agent steps",
        "summary": "Follow each step through completion."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Command search",
        "summary": "Filter available commands and select a result with Return."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Project selector",
        "summary": "Choose a project without losing keyboard focus."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Attachment tray",
        "summary": "Remove files or restore the initial selection."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Reasoning effort",
        "summary": "Choose a reasoning level."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Project files",
        "summary": "Open file previews in a collapsible folder."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Account menu",
        "summary": "Connect account shortcuts to your own handlers."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Result shelf",
        "summary": "Choose generated files and reports."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Appearance and fonts",
        "summary": "Preview themes and compare type sizes and weights."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Open a tab",
        "summary": "Launch a tab with a selected view."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "File change summary",
        "summary": "Review additions and removals by file."
      }
    ]
  },
  {
    "version": "2.3.2",
    "build": 6,
    "date": "2026-12-20",
    "changes": [
      {
        "kind": "updated",
        "page": "playground",
        "component": "Explorer sidebar",
        "summary": "Align the Remixxx mark to a 24 px grid for consistent rendering."
      },
      {
        "kind": "updated",
        "page": "workspace",
        "component": "Terminal and new chat",
        "summary": "Keep the heading clear of the composer when you enlarge the bottom panel. In a tight space, the project picker stays in the composer."
      },
      {
        "kind": "updated",
        "page": "workspace",
        "component": "Navigation",
        "summary": "Tighten the spacing between Back and Forward when the sidebar is hidden."
      }
    ]
  },
  {
    "version": "2.3.1",
    "build": 5,
    "date": "2026-12-20",
    "changes": [
      {
        "kind": "updated",
        "page": "panels",
        "component": "Appearance",
        "summary": "Choose the theme from a rounded menu with icons, a checkmark and a keyboard highlight."
      },
      {
        "kind": "updated",
        "page": "forms",
        "component": "Select",
        "summary": "Use the same picker in forms, filters, settings, charts and panels. Type to find options and press Escape to cancel."
      },
      {
        "kind": "updated",
        "page": "menus",
        "component": "Action menus",
        "summary": "Align labels, row spacing, selection and corner radii across menus."
      },
      {
        "kind": "updated",
        "page": "workspace",
        "component": "Terminal",
        "summary": "Read filenames in aligned columns, type at an inline prompt and recall local commands with the arrow keys."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Compact panel view",
        "summary": "Open a three-column layout in a focused view on small screens. Use the panel picker above the preview to see any pane or all of them."
      },
      {
        "kind": "updated",
        "page": "workspace",
        "component": "File tabs and changes",
        "summary": "Keep the active tab visible and each change marker beside its line number. Fit the new tab shortcuts in a short window."
      },
      {
        "kind": "updated",
        "page": "examples",
        "component": "Resizable panels",
        "summary": "Keep the folder heading on one line even at the minimum pane width."
      }
    ]
  },
  {
    "version": "2.3.0",
    "build": 4,
    "date": "2026-12-20",
    "changes": [
      {
        "kind": "new",
        "page": "examples",
        "component": "Component examples",
        "summary": "Search 150 examples, filter by release and explore 21 page compositions."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Resizable panels",
        "summary": "Drag dividers in eight layouts, including stacked rows, parallel chats and a multi-panel workspace."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Buttons, fields and popovers",
        "summary": "Compare sizes, states and actions. Try inline forms, nested menus and confirmation prompts."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Workspace views",
        "summary": "Explore composer menus, files, changes, pages, terminal, side chat and a question card."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Forms and selection",
        "summary": "Pick a date, time or color. Try suggestions, tokens, verification codes and file drop."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Navigation and overlays",
        "summary": "Use the file tree, accordion, carousel, pagination, context menu, drawer, popover, tooltip and notifications."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Workspace blocks",
        "summary": "Edit cells, track tasks, read notifications and answer a questionnaire. Preview local agents, sign-in choices and search results."
      },
      {
        "kind": "new",
        "page": "examples",
        "component": "Charts and answer cards",
        "summary": "Explore 19 chart variants with data tables, plus examples for places, weather and market data."
      },
      {
        "kind": "updated",
        "page": "guide",
        "component": "Web package",
        "summary": "Import 32 typed controls and helpers from the components entry point."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Effort picker",
        "summary": "Reset restores the initial effort, including Medium on a new chat."
      }
    ]
  },
  {
    "version": "2.2.0",
    "build": 3,
    "date": "2026-12-20",
    "changes": [
      {
        "page": "monitoring",
        "kind": "new",
        "component": "Monitoring",
        "summary": "Track resource usage, trends and job progress."
      },
      {
        "page": "collections",
        "kind": "new",
        "component": "Tables & navigation",
        "summary": "Sort rows, move through tabs and switch workspaces."
      },
      {
        "page": "runs",
        "kind": "new",
        "component": "Activity & review",
        "summary": "Review selected changes, inspect image previews and check results, and filter logs."
      },
      {
        "page": "controls",
        "kind": "new",
        "component": "Settings & safety",
        "summary": "Adjust limits with a stepper, preview masked values and confirm changes to sample text."
      },
      {
        "kind": "new",
        "page": "icons",
        "component": "Laptop and Cloud icons",
        "icons": [
          "laptop",
          "cloud"
        ],
        "summary": "Identify local and cloud locations in the sidebar and composer."
      },
      {
        "page": "icons",
        "kind": "new",
        "component": "Application icons",
        "summary": "Inspect 17 new icons at six control sizes, including resource, activity and file actions.",
        "icons": [
          "activity",
          "cpu",
          "database",
          "server",
          "table",
          "chart",
          "user",
          "users",
          "inbox",
          "archive",
          "upload",
          "pause",
          "pin",
          "package",
          "branchMerge",
          "calendar",
          "tag"
        ]
      },
      {
        "kind": "new",
        "page": "navigation",
        "component": "Sidebar badges",
        "summary": "Find new and updated components in the latest release."
      },
      {
        "kind": "updated",
        "page": "workspace",
        "component": "Work in and Projects",
        "summary": "Expand Cloud to see the default environment. Menus follow the window as it resizes."
      },
      {
        "kind": "updated",
        "page": "workspace",
        "component": "New chat",
        "summary": "The heading stays visible above long drafts with attachments."
      },
      {
        "kind": "updated",
        "page": "workspace-kit",
        "component": "Files",
        "summary": "Switch between code and the file tree in narrow panes. Short panels move actions to File tools."
      },
      {
        "page": "reference",
        "kind": "updated",
        "component": "Application measurements",
        "summary": "Compare the dimensions of desktop controls with the Mac and browser references."
      }
    ]
  },
  {
    "version": "2.1.0",
    "build": 2,
    "date": "2026-12-20",
    "changes": [
      "Open a blank thread in the new workspace and compose a prompt with attachment, model and effort controls.",
      "Resize the sidebar, side panel and bottom panel horizontally and vertically.",
      "Search commands and jump between views with Spotlight.",
      "Adjust light and dark colors, type and density in Settings, then export the preferences as JSON.",
      "Browse the changelog and download versioned library archives."
    ]
  },
  {
    "version": "2.0.0",
    "build": 1,
    "date": "2026-12-20",
    "changes": [
      "Released 21 browser components, 77 SVG icons and TypeScript declarations.",
      "Added the interactive explorer with theme previews, a measurement inspector and code examples."
    ]
  }
]
