\version "2.25.12"
% automatically converted by musicxml2ly from clara3.musicxml
\pointAndClickOff

%% additional definitions required by the score:
fz = #(make-dynamic-script "fz")

\header {
    title =  "polonaise_op1n3.mxl"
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
        autoBeaming = ##f
        }
    }
PartPOneVoiceOne =  \relative a' {
    \repeat volta 2 {
        \clef "treble" \time 3/4 \key d \major | % 1
        \stemUp <a a'>8 _ "risoluto" \stemUp <a a'>4 \stemUp a'8 [
        \stemUp a8 \stemUp a8 ] | % 2
        \acciaccatura { \stemUp fis16 } \stemDown a8 [ \acciaccatura {
            \stemUp d16 } \stemDown fis8 ] \clef "bass" \stemDown d,,,4.
        r8 \clef "treble" | % 3
        \stemDown fis''2 ^\trill \stemDown c'16 [ \stemDown fis,16
        \stemDown b16 \stemDown a16 ] | % 4
        \stemDown fis16 ( [ \stemDown g16 \stemDown a16 \stemDown g16 )
        ] \stemDown g4 r4 \break | % 5
        \stemDown e8 \stemDown e4 -> \stemDown f32 ( [ _\< \stemDown e32
        \stemDown dis32 \stemDown e32 ) ] \stemDown f8 [ \stemDown e16
        \stemDown d16 ] | % 6
        \stemDown fis8 \stemDown fis4 -> \stemDown g32 ( [ \stemDown fis32
        \stemDown e32 \stemDown fis32 ) ] \stemDown g8 [ \stemDown fis16
        _\! \stemDown e16 ] | % 7
        \acciaccatura { \stemUp a,32 ( [ \stemUp cis32 \stemUp e32 ] }
        \stemDown a8 ) \acciaccatura { \stemUp a32 [ \stemUp cis32
            \stemUp e32 ] } \stemDown a8 ~ -5 _\f \stemDown a16 [
        \stemDown g16 -4 \stemDown e16 -3 \stemDown cis16 -2 ] \stemDown
        a16 -1 [ \stemDown g16 -4 \stemDown e16 \stemDown cis16 ] _\!
        \break | % 8
        \stemDown cis4 ~ \stemDown cis16 [ \stemDown a16 \stemDown cis16
        \stemDown e16 ] \stemDown d8 r8 }
    | % 9
    \acciaccatura { \stemUp a32 ( [ \stemUp cis32 \stemUp e32 ] }
    \stemDown a8 ) \stemDown a4 \stemDown bes16 ^\turn [ \stemDown a16 ]
    \stemDown a16 [ \stemDown e16 \stemDown a16 \stemDown g16 ] |
    \barNumberCheck #10
    \clef "bass" \clef "treble" \stemUp a8 [ \stemUp a8 ] \acciaccatura
    { \stemUp d16 } \stemDown f8 [ \acciaccatura { \stemUp d,16 }
    \stemDown f8 ] \stemUp d,,8 \stemUp d,8 \break | % 11
    \clef "treble" r8 \stemUp g''8 ~ -> -3 \stemUp g16 [ \stemUp fis16
    \stemUp g16 -1 \stemUp b16 ] \stemDown d16 [ \stemDown g16 -1
    \stemDown g'16 \stemDown fis16 ] | % 12
    \clef "bass" \clef "treble" \stemUp g8 [ \stemUp g8 ] \acciaccatura
    { \stemUp e,16 ( } \stemDown g8 ) -. \acciaccatura { \stemUp e16 ( }
    \stemDown g8 ) \stemUp cis,,,8 -. \stemUp cis,8 -. | % 13
    r8 \stemDown f'''16 -> [ \stemDown e16 ] \stemDown e16 ( [ _\>
    \stemDown d16 ) \stemDown d16 ( \stemDown c16 ) ] \acciaccatura {
        \stemUp d16 } \stemDown c16 ( [ \stemDown b16 ) \acciaccatura {
        \stemUp c16 } \stemDown b16 ( \stemDown a16 ) ] _\! \break | % 14
    \stemUp e'2. ~ _\p | % 15
    \stemUp <e, e'>8 \stemUp <a e'>16. [ _\f \stemUp <a e'>32 ] \stemUp
    <gis e'>16. [ \stemUp <gis e'>32 ] \stemUp <g e'>16. [ \stemUp <g
        e'>32 ] \stemUp <fis e'>16. [ \stemUp <fis e'>32 ] \stemUp <f
        e'>16. [ \stemUp <f e'>32 ] | % 16
    \stemUp <e e'>8 -. r8 \stemDown <g e' a>4 \arpeggio \arpeggio
    \arpeggio _\p r4 \pageBreak | % 17
    \stemUp <a a'>8 \stemUp <a a'>4 \stemUp a'8 [ \stemUp a8 \stemUp a8
    ] | % 18
    \acciaccatura { \stemUp fis16 } \stemDown a8 [ \acciaccatura {
        \stemUp d16 } \stemDown fis8 ] \clef "bass" \stemDown d,,,4. r8
    \clef "treble" | % 19
    \stemDown fis''2 ^\trill \stemDown c'16 [ \stemDown fis,16 \stemDown
    b16 \stemDown a16 ] | \barNumberCheck #20
    \stemDown fis16 ( [ \stemDown g16 \stemDown a16 \stemDown g16 ) ]
    \stemDown g4 r4 \break | % 21
    \stemDown e8 \stemDown e4 -> \stemDown f32 ( [ \stemDown e32
    \stemDown dis32 \stemDown e32 ) ] \stemDown f8 [ \stemDown e16
    \stemDown d16 ] | % 22
    \stemDown fis8 \stemDown fis4 -> \stemDown g32 ( [ \stemDown fis32
    \stemDown e32 \stemDown fis32 ) ] \stemDown g8 [ \stemDown fis16
    \stemDown e16 ] | % 23
    \acciaccatura { \stemUp a,32 ( [ \stemUp cis32 \stemUp e32 ] }
    \stemDown a8 ) \acciaccatura { \stemUp a32 [ \stemUp cis32 \stemUp e32
        ] } \stemDown a8 ~ _\fz \stemDown a16 [ \stemDown g16 -4
    \stemDown e16 -3 \stemDown cis16 -2 ] \stemDown a16 -1 [ \stemDown g16
    -4 \stemDown e16 \stemDown cis16 ] _\! \break | % 24
    \stemDown cis4 ~ \stemDown cis16 [ \stemDown a16 \stemDown cis16
    \stemDown e16 ] \stemDown d8 r8 ^ "Fine" \bar "|."
    \key f \major \stemDown g4. ^ "Trio." _ "espressivo" ^ "" \stemDown
    d8 [ \stemDown g8. \stemDown f16 ] | % 26
    \stemDown f4 \stemDown es4. \stemDown d8 | % 27
    \stemDown cis8 \stemDown bes''8 -> \stemDown bes16 [ \stemDown g16
    \stemDown e16 \stemDown cis,16 ] \stemDown bes'16 [ \stemDown g16
    \stemDown e16 \stemDown cis16 ] \break | % 28
    \stemDown d4. \stemUp a32 [ \stemUp bes32 \stemUp a32 \stemUp gis32
    ] \stemDown d'8 [ r16 \stemDown c16 ] | % 29
    \stemDown c8. [ \stemDown bes16 ] \stemDown bes'4 \stemDown a4 |
    \barNumberCheck #30
    \stemDown gis4 \acciaccatura { \stemUp a16 [ \stemUp gis16 \stemUp
        fisis16 \stemUp gis16 ] } \stemDown f'8 [ \once \omit
    TupletBracket
    \times 2/3  {
        \stemDown f16 ( \stemDown g16 \stemDown f16 ) ] }
    \stemDown e8 [ \stemDown d8 ] | % 31
    \acciaccatura { \stemUp a16 } \stemDown a'4 ~ \once \omit
    TupletBracket
    \times 2/3  {
        \stemDown a16 ( [ \stemDown f16 \stemDown d16 ) ] }
    \once \omit TupletBracket
    \times 2/3  {
        \stemDown a16 ( [ \stemDown f16 \stemDown d16 ) ] }
    \stemUp bes'8. [ \stemUp a16 ] \break | % 32
    \stemUp <e a>4 s2 | % 33
    \acciaccatura { \stemUp bes16 } \stemDown g'4. \stemDown d8 ^\turn [
    \stemDown g8 \stemDown f8 ~ ] | % 34
    \stemDown f8 \stemDown f4 \stemDown es4 \stemDown d8 | % 35
    \stemDown cis2 ^\turn \once \omit TupletBracket
    \times 2/3  {
        \stemDown e16 ( [ \stemDown d16 \stemDown cis16 ) ] }
    \once \omit TupletBracket
    \times 2/3  {
        \stemDown e16 ( [ \stemDown d16 \stemDown cis16 ) ] }
    \pageBreak | % 36
    \stemDown cis8 ~ [ \once \omit TupletBracket
    \times 2/3  {
        \stemDown cis16 ( \stemDown d16 \stemDown e16 ) ] }
    \stemDown d8 [ \stemDown a8 \stemDown d8. \stemDown c16 ] | % 37
    \stemDown c8. [ \stemDown bes16 ] \acciaccatura { \stemUp bes16 }
    \stemDown bes'4 \stemDown a4 | % 38
    \stemDown gis4 \acciaccatura { \stemUp ais16 [ \stemUp gis16 \stemUp
        fisis16 \stemUp gis16 ] } \stemDown f'8 [ \once \omit
    TupletBracket
    \times 2/3  {
        \stemDown f16 ( \stemDown g16 \stemDown f16 ) ] }
    \stemDown e8 [ \stemDown d8 ] \break | % 39
    \acciaccatura { \stemUp a16 } \stemDown a'4 ~ \once \omit
    TupletBracket
    \times 4/6  {
        \stemDown a16 ( [ \stemDown fis16 \stemDown d16 \stemDown a16
        \stemDown fis16 \stemDown d16 ) ] }
    \stemDown <cis b'>8. [ \stemDown a'16 ] \clef "bass" |
    \barNumberCheck #40
    \stemDown f,,8 r8 \stemUp <eis, g des'>8. [ _\pp \stemUp c'16 ]
    \stemUp f,8 r8 | % 41
    r8 _\f \acciaccatura { \stemUp e16 ( -2 } \stemUp b'8 ) -. -5 [
    \stemUp e8 -. -2 ] \clef "french" \stemDown d''8 [ \stemDown g8.
    ^\turn \stemDown f16 ] \repeat volta 2 {
        \break | % 42
        \stemDown d4 \stemDown e4 r4 \clef "bass" | % 43
        r8 \acciaccatura { \stemUp fis,,,16 ( } \stemUp cis'8 ) [
        \stemUp fis8 ] \clef "treble" \stemDown cis''8 [ \stemDown fis8.
        ^\turn \stemDown e16 ] | % 44
        \stemDown cis4 \stemDown d4 r4 | % 45
        \stemDown cis8 \stemDown b'4 -> \stemDown b16 [ \stemDown a16 ]
        \stemDown a16 [ \stemDown g16 \stemDown fis16 \stemDown e16 ]
        \break | % 46
        \stemDown d8 \stemDown es4 -> \stemDown es16 [ _\> \stemDown d16
        ] \stemDown d16 [ \stemDown c16 \stemDown b16 \stemDown a16 ]
        _\! | % 47
        \stemUp g8 \stemUp <ais, cis>8 ( -> [ \stemUp <b d>8 ) \stemUp
        <ais cis>8 ( -> \stemUp <b d>8 ) \stemUp <ais cis>8 ( -> ] | % 48
        \stemUp <b d>8 ) r8 r4 r4 }
    ^ "D.C. al Fine" }

PartPOneVoiceTwo =  \relative gis' {
    \repeat volta 2 {
        \clef "treble" \time 3/4 \key d \major s4. \stemDown gis16 ( -1
        [ \stemDown a16 ) -1 ] \stemDown b16 ( -1 [ \stemDown cis16 ) -2
        ] \stemDown d16 ( -1 [ \stemDown e16 ) -2 ] s4 \clef "bass" s2
        \clef "treble" \change Staff="2" | % 2
        \stemDown d,,8 [ \stemDown a'8 \stemDown d8 \stemDown fis8
        \stemDown a,8 \stemDown d8 \stemDown fis8 \stemDown a,8
        \stemDown d8 \stemDown fis8 \stemDown a,8 \stemDown d8 \stemDown
        fis8 \stemDown a,8 ] \stemDown d8 \stemDown fis8 | % 3
        \stemDown dis,8 [ \stemDown a'8 \stemDown c8 \stemDown fis8
        \stemDown a,8 \stemDown c8 \stemDown fis8 \stemDown a,8
        \stemDown c8 \stemDown fis8 \stemDown a,8 \stemDown c8 \stemDown
        fis8 \stemDown a,8 ] \stemDown c8 \stemDown fis8 \break | % 5
        \stemDown a,8 \stemDown a'4 \arpeggio _\fz \stemDown cis4
        \arpeggio \stemDown e4 \arpeggio \stemDown g4 \arpeggio r8 r4
        \break | % 8
        }
    | \barNumberCheck #10
    \clef "bass" \clef "treble" \change Staff="1" \stemDown cis,16 [
    \stemDown d16 \stemDown e16 \stemDown d16 ] s4 \break | % 11
    \clef "treble" s2. | % 12
    \clef "bass" \clef "treble" \stemDown b'16 [ \stemDown c16 \stemDown
    d16 \stemDown c16 ] s4*5 \break | % 14
    \stemDown gis,8 [ \stemDown a8 \stemDown gis8 \stemDown g8 \stemDown
    fis8 \stemDown f8 ] s1. \pageBreak s4. \stemDown g16 ( -1 [
    \stemDown a16 ) -1 ] \stemDown b16 ( -1 [ \stemDown cis16 ) -2 ]
    \stemDown d16 ( -1 [ \stemDown e16 ) -2 ] | % 17
    s4 \clef "bass" s2 \clef "treble" \change Staff="2" | % 18
    \stemDown d,,8 [ \stemDown a'8 \stemDown d8 \stemDown fis8 \stemDown
    a,8 \stemDown d8 \stemDown fis8 \stemDown a,8 \stemDown d8 \stemDown
    fis8 \stemDown a,8 \stemDown d8 \stemDown fis8 \stemDown a,8 ]
    \stemDown d8 \stemDown fis8 | % 19
    \stemDown dis,8 [ \stemDown a'8 \stemDown cis8 \stemDown fis8
    \stemDown a,8 \stemDown cis8 \stemDown fis8 \stemDown a,8 \stemDown
    cis8 \stemDown fis8 \stemDown a,8 \stemDown cis8 \stemDown fis8
    \stemDown a,8 ] \stemDown cis8 \stemDown fis8 \break | % 21
    \stemDown a,8 \stemDown a'4 \arpeggio _\fz \stemDown cis4 \arpeggio
    \stemDown e4 \arpeggio \stemDown g4 \arpeggio r8 r4 \break | % 24
    \key f \major s4*5 \break | % 28
    \change Staff="1" s4*11 \stemDown cis,4 \break | % 32
    \stemDown cis4 ( \stemDown d8 ) [ \stemDown <es, a c>8 \stemDown <d
        g bes>8 \stemDown <c fis a>8 ] s4*9 \pageBreak | % 36
    s4*9 \break s2. \clef "bass" | % 39
    \change Staff="2" | \barNumberCheck #40
    \stemDown <d fis>8 r8 \stemDown <a, g'>4 ( \stemDown <d fis>8 ) r8
    s4. \clef "french" \repeat volta 2 {
        | % 41
        \stemDown gis8 [ \stemDown b8 \stemDown d8 \stemDown e8
        \stemDown gis,8 \stemDown b8 \stemDown d8 \stemDown e8 \stemDown
        gis,8 \stemDown b8 \stemDown d8 \stemDown e8 \stemDown gis,8
        \stemDown b8 \stemDown d8 \stemDown e8 \stemDown gis,8 \stemDown
        b8 \stemDown d8 \stemDown e8 \stemDown gis,8 ] \stemDown b8
        \stemDown d8 \stemDown e8 \break \clef "bass" | % 42
        \stemDown a,8 [ \stemDown d8 \stemDown e8 \stemDown a,8 ]
        \stemDown d8 \stemDown e8 \stemDown a,8 [ _\< \stemDown c8
        \stemDown e8 \stemDown a,8 ] \stemDown c8 \stemDown e8 \stemDown
        a,8 [ \stemDown c8 \stemDown f8 \stemDown a,8 ] _\! \stemDown c8
        \stemDown fis8 \clef "treble" | % 43
        \stemDown ais,8 [ \stemDown cis8 \stemDown e8 \stemDown fis8
        \stemDown ais,8 \stemDown cis8 \stemDown e8 \stemDown fis8
        \stemDown ais,8 \stemDown cis8 \stemDown e8 \stemDown fis8
        \stemDown ais,8 \stemDown cis8 \stemDown e8 \stemDown fis8
        \stemDown ais,8 \stemDown cis8 \stemDown e8 \stemDown fis8
        \stemDown ais,8 ] \stemDown cis8 \stemDown e8 \stemDown fis8 | % 44
        \stemDown b,8 [ \stemDown e8 \stemDown fis8 \stemDown b,8 ]
        \stemDown e8 \stemDown fis8 \stemDown b,8 [ \stemDown d8
        \stemDown fis8 \stemDown b,8 ] \stemDown d8 \stemDown fis8
        \stemDown b,8 [ \stemDown d8 \stemDown g8 \stemDown b,8 ]
        \stemDown d8 \stemDown gis8 | % 45
        \stemUp a,,8 \stemDown cis'8 [ \stemDown e8 \stemDown g8
        \stemDown cis,8 \stemDown e8 \stemDown g8 \stemDown cis,8 ]
        \stemDown e8 \stemDown g8 \stemDown a,8 [ \stemDown cis8 ]
        \stemDown e8 \stemDown g8 \break | % 46
        \stemDown d,8 \stemDown a'8 [ \stemDown c8 \stemDown fis8
        \stemDown a,8 \stemDown c8 \stemDown fis8 \stemDown a,8 ]
        \stemDown c8 \stemDown fis8 \stemDown d,8 [ \stemDown a'8 ]
        \stemDown c8 \stemDown fis8 }
    }

PartPOneVoiceThree =  \relative d {
    \repeat volta 2 {
        \clef "bass" \time 3/4 \key d \major | % 1
        \stemDown d8 [ \stemDown <a' d fis>8 \stemDown <a d fis>8
        \stemDown <a d fis>8 \stemDown <a d fis>8 \stemDown <a d fis>8 ]
        s4 \clef "bass" s2 \clef "treble" s1. \break | % 5
        s8*13 \clef "treble" s8*5 \clef "bass" \break | % 8
        \clef "bass" s2. }
    s2. | \barNumberCheck #10
    \clef "bass" \clef "treble" s2. \break | % 11
    \clef "treble" s2. | % 12
    \clef "bass" \clef "treble" s1. \break | % 14
    s4*9 \pageBreak | % 17
    \stemDown d,8 [ \stemDown <a' d fis>8 \stemDown <a d fis>8 \stemDown
    <a d fis>8 \stemDown <a d fis>8 \stemDown <a d fis>8 ] s4 \clef
    "bass" s2 \clef "treble" s1. \break | % 21
    s8*13 \clef "treble" s8*5 \clef "bass" \break | % 24
    \clef "bass" s2. \bar "|."
    \key f \major s4*9 \break | % 28
    s1*3 \break | % 32
    s2. | % 33
    \clef "treble" s2. | % 34
    \clef "bass" s1. \pageBreak | % 36
    s4*9 \break s2. \clef "bass" | % 39
    s8*9 \clef "french" \repeat volta 2 {
        s4. \break s2. \clef "bass" | % 42
        s4. \clef "treble" s8*15 \break | % 46
        s4*9 }
    }

PartPOneVoiceSix =  \relative e {
    \repeat volta 2 {
        \clef "bass" \time 3/4 \key d \major s1 \clef "bass" s2 \clef
        "treble" s2. | % 4
        \stemUp e8 [ \stemUp <g b e>8 \stemUp <g b e>8 \stemUp <g b e>8
        \stemUp <g b e>8 \stemUp <g b e>8 ] \break | % 5
        \stemUp g8 [ \stemUp <b e>8 \stemUp <b e>8 \stemUp <b e>8 ]
        \stemUp gis8 [ \stemUp <b d f>8 ] | % 6
        \stemUp a8 [ \stemUp <d fis>8 \stemUp <d fis>8 \stemUp <d fis>8
        ] \stemUp bes8 [ \stemUp <cis e g>8 ] s8 \clef "treble" s8*5
        \clef "bass" \break | % 8
        \clef "bass" \stemUp a8 [ \stemUp <e' g>8 \stemUp <e g>8 \stemUp
        <e g>8 ] \stemDown <d fis>8 r8 }
    | % 9
    \stemUp g,8 [ \stemUp <a cis e>8 \stemUp <a cis e>8 \stemUp <a cis
        e>8 \stemUp <a cis e>8 \stemUp <a cis e>8 ] | \barNumberCheck
    #10
    \clef "bass" \clef "treble" \stemDown f2. \break | % 11
    \clef "treble" \stemUp f8 [ \stemUp <g b d>8 \stemUp <g b d>8
    \stemUp <g b d>8 \stemUp <g b d>8 \stemUp <g b d>8 ] | % 12
    \clef "bass" \clef "treble" \stemDown e2. | % 13
    \stemUp d8 [ \stemUp <f a b>8 \stemUp <f a b>8 \stemUp <f a b>8 ]
    \stemUp dis8 [ \stemUp <fis a c>8 ] \break | % 14
    \stemDown e2. ~ | % 15
    \stemUp gis8 \stemUp cis8 [ \stemUp c8 \stemUp b8 \stemUp ais8
    \stemUp a8 ] s2. \pageBreak | % 17
    s1 \clef "bass" s2 \clef "treble" s2. | \barNumberCheck #20
    \stemUp e8 [ \stemUp <g b e>8 \stemUp <g b e>8 \stemUp <g b e>8
    \stemUp <g b e>8 \stemUp <g b e>8 ] \break | % 21
    \stemUp g8 [ \stemUp <b e>8 \stemUp <b e>8 \stemUp <b e>8 ] \stemUp
    gis8 [ \stemUp <b d f>8 ] | % 22
    \stemUp a8 [ \stemUp <d fis>8 \stemUp <d fis>8 \stemUp <d fis>8 ]
    \stemUp b8 [ \stemUp <cis e g>8 ] s8 \clef "treble" s8*5 \clef
    "bass" \break | % 24
    \clef "bass" \stemUp a8 [ ^ "Fine" \stemUp <e' g>8 \stemUp <e g>8
    \stemUp <e g>8 ] \stemDown <d fis>8 r8 \bar "|."
    \key f \major \stemUp b8 [ \stemUp d8 \stemUp g8 \stemUp d8 \stemUp
    g8 \stemUp d8 ] | % 26
    \stemUp c8 [ \stemUp es8 \stemUp g8 \stemUp es8 ] \stemUp g8 [
    \stemUp d8 ] | % 27
    \stemUp bes8 [ \stemUp cis8 \stemUp e8 \stemUp cis8 \stemUp e8
    \stemUp cis8 ] \break | % 28
    \stemUp a8 [ \stemUp d8 \stemUp f8 \stemUp d8 \stemUp f8 \stemUp d8
    ] | % 29
    \stemUp bes8 [ \stemUp d8 \stemUp g8 \stemUp d8 ] \stemUp d8 [
    \stemUp f8 ] | \barNumberCheck #30
    \stemUp d8 [ \stemUp f8 \stemUp gis8 \stemUp f8 ] \stemUp d8 [
    \stemUp f8 ] | % 31
    \stemDown <a, d>2 \stemDown a4 \break | % 32
    \stemDown d4. s4. | % 33
    \clef "treble" \stemUp g,,8 \stemUp bes'8 [ \stemUp d8 \stemUp g8 ]
    \stemUp bes,8 [ \stemUp d8 ] | % 34
    \clef "bass" \stemUp bes8 [ \stemUp es8 \stemUp g8 \stemUp bes8
    \stemUp g8 \stemUp f8 ] | % 35
    \stemUp bes,8 [ \stemUp e8 \stemUp g8 \stemUp e8 \stemUp g8 \stemUp
    e8 ] \pageBreak | % 36
    \stemUp a,8 [ \stemUp d8 \stemUp fis8 \stemUp d8 \stemUp fis8
    \stemUp d8 ] | % 37
    \stemUp bes8 [ \stemUp d8 \stemUp g8 \stemUp d8 ] \stemUp d8 [
    \stemUp f8 ] | % 38
    \stemUp d8 [ \stemUp f8 ] \stemUp d8 [ \stemUp g8 ] \stemUp d8 [
    \stemUp gis8 ] \break s2. \clef "bass" | % 39
    \stemUp d8 [ \stemUp fis8 \stemUp a8 \stemUp fis8 ] \stemUp e8 [
    \stemUp g8 ] s4. \clef "french" \repeat volta 2 {
        s4. \break s2. \clef "bass" | % 42
        s4. \clef "treble" s8*15 \break | % 46
        s2. | % 47
        \stemDown <g, b>8 \stemUp es8 ( [ \stemUp d8 ) \stemUp es8 (
        \stemUp d8 ) \stemUp es8 ( ] | % 48
        \stemUp d8 ) ^\p ^ "D.C. al Fine" s8*5 }
    }

PartPOneVoiceSeven =  \relative e {
    \repeat volta 2 {
        \clef "bass" \time 3/4 \key d \major s1 \clef "bass" s2 \clef
        "treble" s2. | % 4
        \stemDown e2. \break | % 5
        \stemDown g2 \stemDown gis4 | % 6
        \stemDown a2 \stemDown bes4 s8 \clef "treble" s8*5 \clef "bass"
        \break | % 8
        \clef "bass" \stemDown a2 s4 }
    | % 9
    \stemDown g2. | \barNumberCheck #10
    \clef "bass" \clef "treble" s2. \break | % 11
    \clef "treble" \stemDown f2. | % 12
    \clef "bass" \clef "treble" s2. | % 13
    \stemDown d2 \stemDown dis4 \break | % 14
    s2. | % 15
    \stemDown e8 \stemDown e2 ~ \stemDown e8 ~ | % 16
    \stemDown <e gis>8 -. r8 \stemDown <a, e' cis'>4 \arpeggio \arpeggio
    \arpeggio \sustainOn r4 \sustainOff \pageBreak | % 17
    s1 \clef "bass" s2 \clef "treble" s2. | \barNumberCheck #20
    \stemDown e'2. \break | % 21
    \stemDown g2 \stemDown gis4 | % 22
    \stemDown a2 \stemDown bes4 s8 \clef "treble" s8*5 \clef "bass"
    \break | % 24
    \clef "bass" \stemDown a2 s4 \bar "|."
    \key f \major \stemDown <g b>2. | % 26
    \stemDown <g c>2 \stemDown <g bes>4 | % 27
    \stemDown <g bes>2. \break | % 28
    \stemDown <fis a>2. | % 29
    \stemDown g2 \stemDown a4 | \barNumberCheck #30
    \stemDown <b d>2 \stemDown bes4 s2. \break | % 32
    s2. | % 33
    \clef "treble" s8 \stemDown g4. ~ \stemDown g4 | % 34
    \clef "bass" \stemDown g4. f''4 \rest f8 \rest | % 35
    \stemDown <g,, bes>2. \pageBreak | % 36
    \stemDown <fis a>2. | % 37
    \stemDown <g bes>2 \stemDown a4 | % 38
    \stemDown bes4 \stemDown b4 \stemDown bes4 \break s2. \clef "bass" | % 39
    \stemDown a2 \stemDown d2 \stemDown a4 \clef "french" \repeat volta
    2 {
        s4 \break s2. \clef "bass" | % 42
        s4. \clef "treble" s8*15 \break | % 46
        s8*7 \stemDown g,2 ~ \stemDown g8 ~ | % 48
        \stemDown g8 \stemUp cis,8 ( [ \stemUp d8 ) ] \stemUp es16 ( [
        \stemUp d16 ] \stemUp g8 ) r8 }
    }

PartPOneVoiceFive =  \relative f {
    \repeat volta 2 {
        \clef "bass" \time 3/4 \key d \major s1 \clef "bass" s2 \clef
        "treble" s1. \break | % 5
        s8*13 \clef "treble" s8*5 \clef "bass" \break | % 8
        \clef "bass" s2. }
    s2. | \barNumberCheck #10
    \clef "bass" \clef "treble" \stemUp f8 [ \stemUp <a d f>8 \stemUp <a
        d f>8 \stemUp <a d f>8 \stemUp <a d f>8 \stemUp <a d f>8 ]
    \break | % 11
    \clef "treble" s2. | % 12
    \clef "bass" \clef "treble" \stemUp e8 [ \stemUp <g c e>8 \stemUp <g
        c e>8 \stemUp <g c e>8 \stemUp <g c e>8 \stemUp <g c e>8 ] s2.
    \break | % 14
    \stemUp b8 [ \stemUp cis8 \stemUp c8 \stemUp b8 \stemUp ais8 \stemUp
    a8 ] s1. \pageBreak | % 17
    s1 \clef "bass" s2 \clef "treble" s1. \break | % 21
    s8*13 \clef "treble" s8*5 \clef "bass" \break | % 24
    \clef "bass" s2. \bar "|."
    \key f \major s4*9 \break | % 28
    s4*9 | % 31
    \stemUp d8 [ \stemUp f8 \stemUp a8 \stemUp f8 ] \stemUp e8 [ \stemUp
    g8 ] \break | % 32
    \stemUp g4 ( \stemUp f8 ) \stemDown fis,8 [ \stemDown g8 \stemDown d8
    ] | % 33
    \clef "treble" s2. | % 34
    \clef "bass" s1. \pageBreak | % 36
    s4*9 \break s2. \clef "bass" | % 39
    s8*9 \clef "french" \repeat volta 2 {
        s4. \break s2. \clef "bass" | % 42
        s4. \clef "treble" s8*15 \break | % 46
        s4*9 }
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
                \context Voice = "PartPOneVoiceOne" {  \voiceOne \PartPOneVoiceOne }
                \context Voice = "PartPOneVoiceTwo" {  \voiceTwo \PartPOneVoiceTwo }
                >> \context Staff = "2" <<
                \mergeDifferentlyDottedOn\mergeDifferentlyHeadedOn
                \context Voice = "PartPOneVoiceThree" {  \voiceOne \PartPOneVoiceThree }
                \context Voice = "PartPOneVoiceSix" {  \voiceTwo \PartPOneVoiceSix }
                \context Voice = "PartPOneVoiceSeven" {  \voiceThree \PartPOneVoiceSeven }
                \context Voice = "PartPOneVoiceFive" {  \voiceFour \PartPOneVoiceFive }
                >>
            >>
        
        >>
    \layout {}
    % To create MIDI output, uncomment the following line:
    %  \midi {\tempo 4 = 96 }
    }

