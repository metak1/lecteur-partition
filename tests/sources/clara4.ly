\version "2.25.12"
% automatically converted by musicxml2ly from clara4.musicxml
\pointAndClickOff

%% additional definitions required by the score:
fz = #(make-dynamic-script "fz")

\header {
    title =  "polonaise_op1n4.mxl"
    composer =  "Clara Schumann"
    encodingsoftware =  "music21 v.10.5.3"
    encodingdate =  "2026-12-29"
    poet =  "Leipzig: Friedrich Hofmeister, 1831."
    copyright =  \markup \column {
        \line { "Typeset by Cypressdome for IMSLP and"}
        \line { "released under the CC BY-SA 4.0 license."} }
    
    }


\layout {
    \context { \Score
        skipBars = ##t
        autoBeaming = ##f
        }
    }
PartPOneVoiceOne =  \relative e'' {
    \repeat volta 2 {
        \clef "treble" \time 3/4 \key c \major | % 1
        \tempo "" 4=92 \acciaccatura { \stemUp e16 } \stemUp e,4. ^
        "Moderato." _ "Risoluto" \stemUp dis32 ( [ \stemUp e32 \stemUp g32
        \stemUp c32 ] \stemDown e8 ) [ d16 \rest \stemDown e16 ] | % 2
        \stemDown e4 ( \stemDown d4 ) r4 | % 3
        \stemDown g16 ( [ \stemDown fis16 \stemDown a16 \stemDown g16 ]
        \stemDown f16 [ \stemDown d16 \stemDown b16 \stemDown g16 ) ]
        \stemUp f8 [ r16 \stemUp d16 ] | % 4
        \stemUp dis4 ( \stemUp e8 ) r8 r8 \stemUp e8 ~ \break | % 5
        \stemUp <e a c>8 [ \stemUp <e a c>8 \stemUp <e a c>8 \stemUp <e
            a c>8 \stemUp <e a c>8 \stemUp <e a c>8 ] | % 6
        \stemUp <e gis c>2 :8 \stemUp <f gis b>8 [ \stemUp <f g b>8 ] | % 7
        \stemUp <e gis e'>8 [ \stemUp <e a e'>8 ] \stemUp e'8 [ \stemUp
        d8 ] \stemUp c8 [ \stemUp b8 ] | % 8
        \stemUp <c, e a>8 [ \stemUp <d e gis b>8 ( -> ] \stemUp <c e a>8
        ) [ \stemUp <d e gis b>8 ( -> ] \stemUp <c e a>8 ) r8 }
    \break | % 9
    \acciaccatura { \stemUp c''16 } \stemDown c,4. \stemDown b32 ( [
    \stemDown c32 \stemDown e32 \stemDown g32 ] \stemDown c8. ) [
    \stemDown c16 ] \repeat volta 2 {
        | \barNumberCheck #10
        \stemDown cis4 \stemDown cis,8 \clef "bass" \stemUp cis,,8
        \stemUp cis,4 -> \clef "treble" | % 11
        \stemDown d'''4. \stemDown cis32 ( [ \stemDown d32 \stemDown f32
        \stemDown as32 ] \stemDown d8 ) -5 [ c16 \rest \stemDown d16 -4
        ] | % 12
        \stemDown f4 \stemDown f,8 \clef "bass" \stemDown g,,8 -.
        \stemUp g,4 -> \clef "treble" \break | % 13
        \clef "treble" r8 \stemDown <e''' e'>16 [ \stemDown <e e'>16 ]
        \stemDown <e e'>8 [ \stemDown <e e'>8 \stemDown <es es'>8
        \stemDown <d d'>8 ] | % 14
        \stemDown <cis cis'>8 [ \stemDown <d d'>8 \stemDown <g g'>8
        \stemDown <f f'>8 \stemDown <e e'>8 \stemDown <d d'>8 ~ ] ~ _\fz
        | % 15
        \stemDown <d d'>4. \stemDown cis16 ( [ _\pp \stemDown d16 ]
        \stemDown e16 [ \stemDown d16 \stemDown f16 \stemDown g,16 ) ] | % 16
        \stemDown c8 [ \stemDown g16 ( \stemDown b16 ] \stemDown c8 ) -.
        [ \stemDown g16 ( \stemDown b16 ] \stemDown c8 ) -. r8 }
    \pageBreak ^ "Fine" | % 17
    \tempo "" 4=120 r8 ^ "Trio. Vivace." _\p \stemDown e8 -. [ \stemDown
    fis8 -. \stemDown gis8 -. \stemDown a8 -. \stemDown b8 -. ] \repeat
    volta 2 {
        | % 18
        \stemDown c8 [ \acciaccatura { \stemUp b16 } \stemDown c8
        \stemDown c,8 ] r8 r4 | % 19
        r8 \stemDown a'8 -. [ \stemDown b8 -. _ "cresc." \stemDown cis8
        -. \stemDown d8 -. \stemDown e8 -. ] | \barNumberCheck #20
        \stemDown f8 -. [ \acciaccatura { \stemUp e16 } \stemDown f8 -.
        \stemDown f,8 -. ] r8 r4 | % 21
        r8 \stemDown <e e'>8 -. [ \stemDown <fis fis'>8 -. \stemDown
        <gis gis'>8 -. \stemDown <a a'>8 -. \stemDown <b b'>8 -. ] | % 22
        \stemDown <a a'>8 [ \stemDown <b b'>8 \stemDown <c c'>8
        \stemDown <d d'>8 \stemDown <dis dis'>8 \stemDown <e e'>8 ]
        \break | % 23
        r8 \stemDown e'8 [ \stemDown gis,8 \stemDown b8 \stemDown e,8 ]
        \acciaccatura { \stemUp dis'16 } \stemDown e8 | % 24
        \stemDown e,8 [ \acciaccatura { \stemUp dis16 } \stemDown e8
        \stemDown e,,8 ] r8 r4 | % 25
        \stemDown <g c e>2 :8 _\p _\< \stemDown <g c e>8 [ \stemDown <g
            ais e'>8 ] _\! | % 26
        \stemDown <g b f'>2 :8 \stemDown <a c fis>8 [ _ "cresc."
        \stemDown <a c fis>8 ] | % 27
        \stemDown <g c g'>4 \stemDown <c e g c>4 \arpeggio \arpeggio
        \arpeggio \arpeggio _\ff \stemDown <c e g c>4 \arpeggio
        \arpeggio \arpeggio \arpeggio | % 28
        \stemDown <a b'>8 -. [ _\> \stemDown <a a'>8 -. \stemDown <a g'>8
        -. \stemDown <a f'>8 -. \stemDown <a e'>8 -. \stemDown <a d>8 -.
        ] _\! \break | % 29
        \stemDown c8 -. [ _\p \stemDown g8 -. \stemDown a8 -. \stemDown
        b8 -. \stemDown c8 -. \stemDown e8 -. ] | \barNumberCheck #30
        \stemDown a2 -> \stemDown g4 | % 31
        \stemDown c,8 -. [ \stemDown g8 -. \stemDown a8 -. _\pp
        \stemDown b8 -. \stemDown c8 -. ] r8 | % 32
        R2. }
    | % 33
    r8 \stemUp fis,8 -. [ \stemUp g8 -. \stemUp a8 -. \stemUp b8 -.
    \stemUp c8 -. ] \repeat volta 2 {
        | % 34
        \stemDown cis2 -> \stemDown d4 \break | % 35
        r8 \stemDown a'8 -. [ \stemDown gis8 -. \stemDown g8 -.
        \stemDown fis8 -. \stemDown f8 -. ] | % 36
        \stemDown e8 -. [ \stemDown d8 -. \stemDown c8 -. \stemDown b8
        -. \stemDown a8 -. \stemDown g8 -. ] | % 37
        \stemUp <e g c>2. :16 _ "cresc." | % 38
        \stemUp <d f c'>2 :8 _\fz \stemUp <d f b>8 [ \stemUp <d f b>8 ]
        | % 39
        \stemUp <c e c'>8 \stemUp <b d gis>8 ~ ~ ~ _\ff \stemUp <b d
            gis>2 | \barNumberCheck #40
        \stemUp <c a'>8. [ \stemUp <c a'>16 ] \stemUp <c a'>4 r4 }
    ^ "D.C. al Fine" }

PartPOneVoiceSix =  \relative a {
    \repeat volta 2 {
        \clef "bass" \time 3/4 \key c \major | % 1
        a8 \rest ^\f \stemUp <e g c>8 \stemUp <e g c>2 :8 | % 2
        a8 \rest \stemUp <f a c>8 [ \stemUp <f a c>8 \stemUp <f a c>8 ]
        \stemUp <f as c>8 [ \stemUp <f as c>8 ] | % 3
        a8 \rest \stemUp <g b>8 \stemUp <g b>2 :8 | % 4
        a8 \rest \stemUp <g b>8 \stemUp <c, c'>8 [ \stemUp <b b'>8
        \stemUp <a a'>8 \stemUp <gis gis'>8 ] \break | % 5
        s1*3 \clef "treble" }
    \break | % 9
    \clef "treble" \repeat volta 2 {
        r8 \stemUp <c' e g>8 \stemUp <c e g>2 :8 s4. \clef "bass" s4.
        \clef "treble" | \barNumberCheck #10
        r8 \stemUp cis8 \stemUp e8 \stemUp g8 \stemUp cis,2 :8 \stemUp e2
        \stemUp g2 | % 11
        r8 \stemUp d8 [ _\< \stemUp f8 \stemUp as8 \stemUp d,8 \stemUp f8
        \stemUp as8 \stemUp d,8 ] \stemUp f8 \stemUp as8 \stemUp b,8 [
        \stemUp d8 ] _\! \stemUp f8 \stemUp as8 \clef "bass" \clef
        "treble" | % 12
        r8 \stemUp d,8 \stemUp g8 \stemUp d2 :8 \stemUp g2 \break | % 13
        \clef "treble" | % 15
        r8 \stemUp b,8 \stemUp f'8 \stemUp b,2 :8 \stemUp f'2 \clef
        "bass" }
    \pageBreak | % 17
    \clef "bass" \repeat volta 2 {
        s2*5 \break | % 23
        s2*9 \break | % 29
        s1*3 }
    \repeat volta 2 {
        s1. \break | % 35
        s2*9 }
    }

PartPOneVoiceSeven =  \relative c {
    \repeat volta 2 {
        \clef "bass" \time 3/4 \key c \major | % 1
        \stemDown c2. | % 2
        \stemDown c2. | % 3
        \stemDown c2. | % 4
        \stemDown c4 s2 \break | % 5
        s1*3 \clef "treble" }
    \break | % 9
    \clef "treble" \repeat volta 2 {
        \stemDown bes'2. s4. \clef "bass" s4. \clef "treble" |
        \barNumberCheck #10
        \stemDown bes2 | % 11
        \stemDown <bes b>2 s8 \clef "bass" s4. \clef "treble" | % 12
        \stemDown b2 \break | % 13
        \clef "treble" s1 | % 15
        \stemDown g2. -> s2. \clef "bass" }
    \pageBreak | % 17
    \clef "bass" \repeat volta 2 {
        s2*9 \break | % 23
        s2*9 \break | % 29
        s1*3 }
    \repeat volta 2 {
        s1. \break | % 35
        s2*9 }
    }

PartPOneVoiceTwo =  \relative a, {
    \repeat volta 2 {
        \clef "bass" \time 3/4 \key c \major s1*3 \break | % 5
        \stemDown <a a'>4 \once \omit TupletBracket
        \times 2/3  {
            \stemUp gis16 ( -4 [ \stemUp a16 -3 \stemUp c16 ) -2 ] }
        \stemDown e16 -1 [ \stemDown a16 -2 ] \stemDown c8. -1 [
        \stemDown c16 -2 ] | % 6
        \stemDown d2 -> \stemDown <d, d'>4 \change Staff="1" s4
        \stemDown <f' b>4 \stemDown <d gis>4 \change Staff="2" | % 8
        \stemUp <a, a'>8 [ \stemUp <e e'>8 ( -> ] \stemUp <a a'>8 ) [
        \stemUp <e e'>8 -> ] \stemDown <a a'>8 r8 \clef "treble" }
    \break | % 9
    \clef "treble" \repeat volta 2 {
        s8*9 \clef "bass" s4. \clef "treble" s8*9 \clef "bass" s4. \clef
        "treble" \break | % 13
        \clef "treble" \stemUp <c' e g>8 [ \stemUp <d es g>8 \stemUp <c
            es g>8 \stemUp <bes es g>8 \stemUp <a c fis>8 \stemUp <as b
            f'>8 ] | % 14
        \stemUp <g bes e>8 [ \stemUp <f a d>8 \stemUp <e g cis>8 \stemUp
        <f a d>8 \stemUp <g c e>8 \stemUp <as d f>8 ] s2. | % 16
        \stemUp <c e>8 [ \stemUp <g d' f>8 ( \stemUp <c e>8 ) \stemUp <g
            d' f>8 ( ] \stemUp <c e>8 ) r8 \clef "bass" }
    \pageBreak ^ "Fine" | % 17
    \clef "bass" \repeat volta 2 {
        \stemDown <a c e>2. :16 | % 18
        \stemDown <a c e>2. :16 | % 19
        \stemDown <a d f>2. :16 | \barNumberCheck #20
        \stemDown <a d f>2. :16 | % 21
        \stemDown <gis b d e>2. :16 ^\f | % 22
        \stemDown <a c e>2. :16 \break | % 23
        \stemDown <e gis b e>2. :16 | % 24
        \stemDown <e gis b e>8 [ \stemDown <e gis b e>8 ] r8
        \acciaccatura { \stemUp dis'16 } \stemDown e8 [ \stemDown e,8 ]
        r8 | % 25
        r8 \stemDown g8 -. [ \stemDown a8 -. \stemDown b8 -. \stemDown c8
        -. \stemDown cis8 -. ] | % 26
        \stemDown d2 \stemDown <dis, dis'>4 | % 27
        \stemDown <e e'>8 -. [ \stemDown <d d'>8 -. \stemDown <c c'>8 -.
        \stemDown <b b'>8 -. \stemDown <a a'>8 -. \stemDown <g g'>8 -. ]
        | % 28
        \stemUp f8 [ \stemUp <f' a d>8 ] \stemDown <f a d>2 :8 \break | % 29
        \stemUp g,8 [ \stemUp <g' c e>8 ] \stemDown <g c e>2 :8 |
        \barNumberCheck #30
        \stemUp g,8 [ \stemUp <g' b d f>8 ] \stemDown <g b d f>2 :8 | % 31
        \stemDown <c e>8 r8 r8 \stemUp g,8 -. [ \stemUp a8 -. \stemUp b8
        -. ] | % 32
        \stemUp c2 -> r4 }
    \repeat volta 2 {
        | % 33
        \stemUp g8 [ ^\p \stemUp <g' b f'>8 ] \stemDown <g b f'>2 :8 | % 34
        \stemDown <g ais f'>2 \stemDown <g b f'>8 [ \stemDown <g b f'>8
        ] \break | % 35
        \stemUp g,8 [ \stemUp <g' b f'>8 ] \stemDown <g b f'>2 :8 | % 36
        \stemDown <g b f'>2. :8 | % 37
        r8 \stemUp <c,, c'>8 -. [ \stemUp <d d'>8 -. \stemUp <e e'>8 -.
        \stemUp <f f'>8 -. \stemUp <g g'>8 -. ] | % 38
        \stemUp <gis gis'>2 \stemUp <gis gis'>4 | % 39
        \stemDown <a a'>8 \stemUp <f f'>8 -. [ \stemUp <e e'>8 -.
        \stemUp <d d'>8 -. \stemUp <c c'>8 -. \stemUp <b b'>8 -. ] |
        \barNumberCheck #40
        \stemUp <a a'>8. [ \stemUp <a a'>16 ] \stemUp <a a'>4 r4 }
    ^ "D.C. al Fine" }

PartPOneVoiceThree =  \relative c {
    \repeat volta 2 {
        \clef "bass" \time 3/4 \key c \major s1*3 \break | % 5
        s1. | % 7
        \stemDown <c c'>8 [ \stemDown <cis cis'>8 ] \stemDown <d d'>4
        \stemUp <e, e'>4 s2. \clef "treble" }
    \break | % 9
    \clef "treble" \repeat volta 2 {
        s8*9 \clef "bass" s4. \clef "treble" s8*9 \clef "bass" s4. \clef
        "treble" \break | % 13
        \clef "treble" s1*3 \clef "bass" }
    \pageBreak | % 17
    \clef "bass" \repeat volta 2 {
        s2*9 \break | % 23
        s2*9 \break | % 29
        s1*3 }
    \repeat volta 2 {
        s1. \break | % 35
        s2*9 }
    }


% The score definition
\score {
    <<
        
        \new PianoStaff
        <<
            \set PianoStaff.instrumentName = "Piano"
            \set PianoStaff.shortInstrumentName = "Pno"
            
            \context Staff = "1" << 
                \mergeDifferentlyDottedOn\mergeDifferentlyHeadedOn
                \context Voice = "PartPOneVoiceOne" {  \PartPOneVoiceOne }
                >> \context Staff = "2" <<
                \mergeDifferentlyDottedOn\mergeDifferentlyHeadedOn
                \context Voice = "PartPOneVoiceSix" {  \voiceOne \PartPOneVoiceSix }
                \context Voice = "PartPOneVoiceSeven" {  \voiceTwo \PartPOneVoiceSeven }
                \context Voice = "PartPOneVoiceTwo" {  \voiceThree \PartPOneVoiceTwo }
                \context Voice = "PartPOneVoiceThree" {  \voiceFour \PartPOneVoiceThree }
                >>
            >>
        
        >>
    \layout {}
    % To create MIDI output, uncomment the following line:
    %  \midi {\tempo 4 = 92 }
    }

