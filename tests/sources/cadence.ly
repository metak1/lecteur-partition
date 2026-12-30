\version "2.24.0"
\header { title = "Cadence" composer = "Test" tagline = ##f }
\score { \new PianoStaff << \new Staff \relative c'' { \time 4/4 \key f \major c4 d e f | g2\fermata \cadenzaOn \teeny a16[ bes c d] e[ f g a] g[ f e d] \normalsize c2 \cadenzaOff \bar "|" \clef "treble_8" c,4 bes a2 | f1 \bar "|." }
 \new Staff \relative c { \clef bass \key f \major f2 c | f1 s2 s4 | <f a>2. r4 | f1 } >> \layout { indent = 0 } \midi {} }
