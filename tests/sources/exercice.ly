\version "2.24.0"
\header { title = "Exercice de contrôle" composer = "Test" tagline = ##f }
\paper { indent = 0 }
haut = \relative c'' {
  \key d \major \time 4/4 \tempo "Allegro" 4 = 96
  <<{ a4 b cis8 d e4 }\\{ fis,2 g4 a }>> |
  \tuplet 3/2 { d8 e fis } g4. fis8 e4~ |
  e4 dis8 d cis! c b16 a g fis |
  \ottava #1 fis''2 g8 a b4 \ottava #0 |
  \time 3/4 <d,, fis a>2. | r8 a'16 b cis8. d16 r4 |
  <<{ d2.~ | d4 r2 }\\{ r4 fis,8 g a4 | b8 a g4 fis }>> |
  \acciaccatura cis'8 d4 \grace { e16 fis } g4 bes |
  \key bes \major \time 6/8 bes,8 c d es4 f8 | g4. r8 d8 d |
  \time 2/4 \tuplet 5/4 { g16 a bes c d } es4 | d32 c bes a g16 f es4 |
  \cadenzaOn d8 [ es f g a bes ] c [ d es f ] g4 \cadenzaOff \bar "|"
  \time 4/4 r2 \clef bass <f,,, bes>2 | \clef treble d''1 \bar "|."
}
bas = \relative c {
  \key d \major \clef bass
  d8 a' fis a d, a' fis a | e2 a,4 cis | R1 |
  \clef treble <d'' fis>4 <e g> <fis a>2 | \clef bass
  d,,2. | a'4 a, a' | <<{ fis'4 e d }\\{ d,2. }>> | g8 a b4 a |
  \ottava #-1 d,,2 d4 \ottava #0 |
  \key bes \major bes''4. f | es8 d c bes4. |
  bes2~ | bes4 r8 bes |
  \cadenzaOn s2.*2 \cadenzaOff
  bes4 d f2 | <bes,, bes'>1
}
\score { \new PianoStaff << \new Staff \haut \new Staff \bas >> \layout { } \midi { } }
