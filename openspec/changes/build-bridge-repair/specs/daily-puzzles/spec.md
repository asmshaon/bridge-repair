## Purpose

Gives a child nine new bridge puzzles every day that they can solve by moving shapes, with no words and no internet.

## ADDED Requirements

### Requirement: Nine new puzzles each day
The app SHALL give three Easy, three Medium and three Hard bridges for each date. Every phone SHALL show the same bridges on the same local date, without the internet.

#### Scenario: Same day on two phones
- **WHEN** two phones open the app on the same date
- **THEN** both show the same nine bridges in the same order

#### Scenario: A new day begins
- **WHEN** the date changes and the child goes to the next puzzle
- **THEN** the child gets the first Easy bridge of the new day

### Requirement: Bridges do not repeat within a week
The app MUST NOT show the same bridge twice at one level within any seven days in a row.

#### Scenario: Playing every day
- **WHEN** a child plays every day for two years
- **THEN** at least seven days pass before any bridge comes back at the same level

### Requirement: Every bridge can be solved
The pieces of each bridge SHALL fill its gap exactly. Easy bridges have three pieces, Medium four and Hard five.

#### Scenario: Pieces fill the gap
- **WHEN** a bridge is made for any date and level
- **THEN** every spot in the gap is covered by exactly one piece

### Requirement: Pieces follow the finger
A dragged piece SHALL stay under the finger, even on a quick swipe. A child SHALL also be able to tap a piece and then tap a gap.

#### Scenario: Piece fits
- **WHEN** the child drops a piece on a gap of the same shape
- **THEN** the piece slides in and stays there

#### Scenario: Piece does not fit
- **WHEN** the child drops a piece on a gap of another shape
- **THEN** the piece shakes and goes back to the bench, and nothing is lost

#### Scenario: Dropped somewhere else
- **WHEN** the child drops a piece away from the bridge
- **THEN** the piece goes back to the bench

#### Scenario: Tap and tap
- **WHEN** the child taps a piece and then taps the gap it fits
- **THEN** the piece moves into that gap

### Requirement: Hard pieces can be turned
In Hard, at least one piece SHALL start the wrong way round, and a tap SHALL turn a piece by a quarter. Easy and Medium pieces always start the right way round.

#### Scenario: Turning a piece
- **WHEN** the child taps a Hard piece on the bench
- **THEN** the piece makes a quarter turn

### Requirement: Help without words
The app SHALL show a glowing dot that makes the next good move when the child asks, and once by itself the first time a child plays each level. Any touch SHALL stop it.

#### Scenario: First time
- **WHEN** a child has never solved a puzzle at this level and does nothing for about a second
- **THEN** the glowing dot shows a move

#### Scenario: Asking for help
- **WHEN** the child taps the help button
- **THEN** the glowing dot shows a piece and the gap it fits

### Requirement: A clear reward
When the bridge is whole, the flower cart SHALL roll across it, the sun SHALL move one step along the sky, and the stars earned SHALL appear, followed by one large button to go on.

#### Scenario: Bridge finished
- **WHEN** the last piece goes in
- **THEN** the cart crosses, the stars appear and the next button is shown

#### Scenario: Last puzzle of the day
- **WHEN** the child solves the ninth puzzle
- **THEN** the button leads to the leader board
