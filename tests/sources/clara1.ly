\version "2.25.12"
% automatically converted by musicxml2ly from clara1.musicxml
\pointAndClickOff

\header {
    title =  "polonaise_op1n1.mxl"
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
PartPOneVoiceOne =  \relative g' {
    \repeat volta 2 {
        \repeat volta 2 {
            \clef "treble" \time 3/4 \key es \major | % 1
            r8 _\mf \stemUp <g bes>16 [ \stemUp <g bes>16 \stemUp <g
                bes>8 ] r8 r4 | % 2
            \stemUp g'4 ( \stemUp f8 ) r8 r4 | % 3
            r8 \stemDown <g, es'>16 [ \stemDown <g es'>16 \stemDown <g
                es'>8 ] r8 r4 | % 4
            \stemUp f'4 ( \stemUp es8 ) r8 r4 | % 5
            \stemDown d4. _\f \once \omit TupletBracket
            \times 2/3  {
                \stemDown bes16 [ \stemDown d16 \stemDown f16 ] }
            \once \omit TupletBracket
            \times 2/3  {
                \stemDown bes16 [ \stemDown d16 \stemDown f16 ] }
            \once \omit TupletBracket
            \times 2/3  {
                \stemDown as16 [ \stemDown g16 \stemDown f16 ] }
            \break | % 6
            \stemDown es4. \once \omit TupletBracket
            \times 2/3  {
                \stemUp es,16 [ \stemUp g16 \stemUp bes16 ] }
            \once \omit TupletBracket
            \times 2/3  {
                \stemDown es16 [ \stemDown g16 \stemDown bes16 ] }
            \once \omit TupletBracket
            \times 2/3  {
                \stemDown es16 [ \stemDown d16 \stemDown c16 ] }
            | % 7
            \stemDown bes4. \once \omit TupletBracket
            \times 2/3  {
                \stemUp bes,,16 [ \stemUp d16 \stemUp f16 ] }
            \once \omit TupletBracket
            \times 2/3  {
                \stemDown bes16 [ \stemDown d16 \stemDown f16 ] }
            \once \omit TupletBracket
            \times 2/3  {
                \stemDown as16 [ \stemDown g16 \stemDown f16 ] }
            | % 8
            \stemDown es8 [ \once \omit TupletBracket
            \times 2/3  {
                \stemDown as16 ( \stemDown g16 \stemDown f16 ] }
            \stemDown es,8 ) -. [ \once \omit TupletBracket
            \times 2/3  {
                \stemDown as16 ( _\p \stemDown g16 \stemDown f16 ] }
            \stemDown es8 ) -. r8 }
        | % 9
        \stemUp <f, as>4. \arpeggio \arpeggio _\mf \stemUp g16 [ \stemUp
        as16 ] \stemUp d16 [ \stemUp as16 \stemUp c16 \stemUp bes16 ]
        \break | \barNumberCheck #10
        \stemUp fis8 \stemUp g8 ~ -> \stemUp g16 [ \stemUp bes16 \stemUp
        es16 \stemUp g16 ] \stemDown bes16 [ \stemDown es16 \stemDown d16
        \stemDown c16 ] | % 11
        \stemDown bes8 \stemDown a8 ~ -> \stemDown a16 [ \stemDown c16
        \stemDown es16 \stemDown e16 ] \stemDown g16 [ \stemDown f16
        \stemDown es16 \stemDown c16 ] | % 12
        \stemDown bes16 ( [ \stemDown a16 _ "calando" \stemDown as16
        \stemDown g16 ] \stemDown f16 [ \stemDown es16 \stemDown d16
        \stemDown c16 ) ] \stemUp bes16 -. [ \stemUp as16 -. \stemUp g16
        -. \stemUp f16 -. ] | % 13
        r8 _\mf \stemUp <g bes>16 [ \stemUp <g bes>16 \stemUp <g bes>8 ]
        r8 r4 \break | % 14
        \stemUp g'4 \stemUp f8 r8 r4 | % 15
        r8 \stemDown <g, es'>16 [ \stemDown <g es'>16 \stemDown <g es'>8
        ] r8 r4 | % 16
        \stemUp f'4 \stemUp es8 r8 r4 | % 17
        \stemDown d4. _\f \once \omit TupletBracket
        \times 2/3  {
            \stemDown bes16 [ \stemDown d16 \stemDown f16 ] }
        \once \omit TupletBracket
        \times 2/3  {
            \stemDown bes16 [ \stemDown d16 \stemDown f16 ] }
        \once \omit TupletBracket
        \times 2/3  {
            \stemDown as16 [ \stemDown g16 \stemDown f16 ] }
        | % 18
        \stemDown es4. \once \omit TupletBracket
        \times 2/3  {
            \stemUp es,16 [ \stemUp g16 \stemUp bes16 ] }
        \once \omit TupletBracket
        \times 2/3  {
            \stemDown es16 [ \stemDown g16 \stemDown bes16 ] }
        \once \omit TupletBracket
        \times 2/3  {
            \stemDown es16 [ \stemDown d16 \stemDown c16 ] }
        \break | % 19
        \stemDown bes4. \once \omit TupletBracket
        \times 2/3  {
            \stemUp bes,,16 [ \stemUp d16 \stemUp f16 ] }
        \once \omit TupletBracket
        \times 2/3  {
            \stemDown bes16 [ \stemDown d16 \stemDown f16 ] }
        \once \omit TupletBracket
        \times 2/3  {
            \stemDown as16 [ \stemDown g16 \stemDown f16 ] }
        | \barNumberCheck #20
        \stemDown es8 [ \once \omit TupletBracket
        \times 2/3  {
            \stemDown as16 ( \stemDown g16 \stemDown f16 ] }
        \stemDown es,8 ) -. [ \once \omit TupletBracket
        \times 2/3  {
            \stemDown as16 ( \stemDown g16 \stemDown f16 ] }
        \stemDown es8 ) -. r8 ^ "Fine" \bar "||"
        \pageBreak | % 21
        \key as \major r8 ^ "Trio." _ "delicato" ^ "" \stemDown c32 [
        \stemDown es16. ] \stemDown b32 [ \stemDown d16. ] \stemDown c32
        [ \stemDown es16. ] \stemDown des32 [ \stemDown f16. ] \stemDown
        c32 [ \stemDown es16. ] | % 22
        \stemDown d16 [ \stemDown es16 \stemDown des16 \stemDown g,16 ]
        \stemDown bes4. -> \stemDown b8 ( | % 23
        \stemDown bes16 ) [ \stemDown c16 \stemDown bes16 \stemDown as16
        ] \stemDown g16 ( [ \stemDown as16 \stemDown c16 \stemDown es16
        ] \stemDown as16 [ \stemDown c16 \stemDown bes16 \stemDown as16
        ) ] | % 24
        \stemDown g16 ( [ \stemDown f16 \stemDown es8 ) ] \stemDown f16
        ( [ \stemDown es16 \stemDown d8 ) ] \stemDown es8 [ \stemDown d8
        ( -> ] \break | % 25
        \stemDown des16 ) [ \stemDown es16 \stemDown des16 \stemDown g,16
        ] \stemDown bes4. -> -2 \stemDown b8 -3 | % 26
        \stemDown c16 -4 [ \stemDown des16 -5 \stemDown c16 \stemDown
        bes16 ] \stemUp as4 r8 \stemUp as8 | % 27
        \stemUp g16 ( -4 [ \stemUp f16 \stemUp e16 \stemUp f16 ) -1 ]
        \stemDown c'16 ( [ \stemDown bes16 \stemDown a16 -1 \stemDown
        bes16 ) ] \stemDown g'16 ( [ \stemDown f16 \stemDown e16
        \stemDown f16 ) ] | % 28
        \stemDown es16 [ \stemDown as16 \stemDown c8 ~ ] \stemDown c16 [
        \stemDown bes16 \stemDown as16 \stemDown g16 ] \stemDown as8 r8
        }
    \break | % 29
    r8 \stemUp <bes, des>8 \arpeggio [ \arpeggio \stemUp <as c>8
    \arpeggio \arpeggio \stemUp <g bes>8 \arpeggio \arpeggio \stemUp <f
        as>8 \arpeggio \arpeggio \stemUp <e g>8 \arpeggio ] \arpeggio |
    \barNumberCheck #30
    \stemUp <f as>16 [ \stemUp bes16 \stemUp as16 \stemUp g16 ] \stemUp
    f8 r8 r4 | % 31
    \stemDown <es g>8 [ _\< \stemDown <bes' es g>8 \stemDown <c es fis>8
    \stemDown <b d f>8 \stemDown <b es>8 \stemDown <as d>8 ] | % 32
    \stemUp <g es'>8 [ _\! \stemUp <es es'>16 \stemUp <es es'>16 ]
    \stemUp <es es'>8 [ \stemUp <es es'>8 \stemUp <es es'>8 \stemUp <es
        es'>8 ] \break | % 33
    r8 \stemDown c'32 [ \stemDown es16. ] \stemDown b32 [ \stemDown d16.
    ] \stemDown c32 [ \stemDown es16. ] \stemDown des32 [ \stemDown f16.
    ] \stemDown c32 [ \stemDown es16. ] | % 34
    \stemDown d16 [ \stemDown es16 \stemDown des16 \stemDown g,16 ]
    \stemDown bes4. -> \stemDown b8 ( | % 35
    \stemDown bes16 ) [ \stemDown c16 \stemDown bes16 \stemDown as16 ]
    \stemDown g16 ( [ \stemDown as16 \stemDown c16 \stemDown es16 ]
    \stemDown as16 [ _\< \stemDown c16 \stemDown bes16 _\! \stemDown as16
    ) ] | % 36
    \stemDown g16 ( [ \stemDown f16 \stemDown es8 ) ] \stemDown f16 ( [
    \stemDown es16 \stemDown d8 ) ] \stemDown es8 [ \stemDown d8 ( -> ]
    \break | % 37
    \stemDown des16 ) [ \stemDown es16 \stemDown des16 \stemDown g,16 ]
    \stemDown bes4. -> -2 \stemDown b8 -3 | % 38
    \stemDown c16 -4 [ \stemDown des16 -5 \stemDown c16 \stemDown bes16
    ] \stemUp as4 r8 \stemUp as8 | % 39
    \stemUp g16 ( -4 [ \stemUp f16 \stemUp e16 \stemUp f16 ) -1 ]
    \stemDown c'16 ( [ \stemDown bes16 \stemDown a16 -1 \stemDown bes16
    ) ] \stemDown g'16 ( [ \stemDown f16 \stemDown e16 \stemDown f16 ) ]
    | \barNumberCheck #40
    \stemDown es16 [ \stemDown as16 \stemDown c8 ~ ] \stemDown c16 [
    \stemDown bes16 \stemDown as16 \stemDown g16 ] \stemDown as8 r8 ^
    "D.C. al Fine" \bar "|."
    }

PartPOneVoiceTwo =  \relative es {
    \repeat volta 2 {
        \repeat volta 2 {
            \clef "bass" \time 3/4 \key es \major | % 1
            \stemDown <es es'>8 [ \stemDown <bes bes'>8 \stemDown <es
                es'>8 \stemDown <bes bes'>8 \stemDown <es es'>8
            \stemDown <bes bes'>8 ] \change Staff="1" | % 2
            \stemDown as''4. r8 r4 \change Staff="2" | % 3
            \stemDown <des,, des'>8 [ \stemDown <es es'>8 \stemDown <des
                des'>8 \stemDown <es es'>8 \stemDown <des des'>8
            \stemDown <es es'>8 ] \change Staff="1" | % 4
            \stemDown as'4. r8 r4 \change Staff="2" | % 5
            \stemUp bes,,8 \clef "treble" \stemUp <bes' f' as>16 [
            \stemUp <bes f' as>16 ] \stemUp <bes f' as>8 [ \stemUp <bes
                f' as>8 \stemUp <bes f' as>8 \stemUp <bes f' as>8 ]
            \clef "bass" \break | % 6
            \clef "bass" \stemDown es,8 \clef "treble^8" \stemUp <bes''
                es g>16 [ \stemUp <bes es g>16 ] \stemUp <bes es g>8 [
            \stemUp <bes es g>8 \stemUp <bes es g>8 \stemUp <bes es g>8
            ] \clef "bass" | % 7
            \stemUp bes,,8 \clef "treble" \stemUp <bes' f' as>16 [
            \stemUp <bes f' as>16 ] \stemUp <bes f' as>8 [ \stemUp <bes
                f' as>8 \stemUp <bes f' as>8 \stemUp <bes f' as>8 ] | % 8
            \stemUp <es g>8 [ \stemUp <bes d f as>8 ( \stemUp <es g>8 )
            -. ] \stemUp <bes d f as>8 ( [ \stemUp <es g>8 ) -. ] r8
            \clef "bass" }
        s2. \break | \barNumberCheck #10
        s1. | % 12
        \stemDown <bes d>8 r8 r4 r4 | % 13
        \stemDown <es, es'>8 [ \stemDown <bes bes'>8 \stemDown <es es'>8
        \stemDown <bes bes'>8 \stemDown <es es'>8 \stemDown <bes bes'>8
        ] \break \change Staff="1" | % 14
        \stemDown as''4. r8 r4 \change Staff="2" | % 15
        \stemDown <des,, des'>8 [ \stemDown <es es'>8 \stemDown <des
            des'>8 \stemDown <es es'>8 \stemDown <des des'>8 \stemDown
        <es es'>8 ] \change Staff="1" | % 16
        \stemDown as'4. r8 r4 \change Staff="2" | % 17
        \stemUp bes,,8 \clef "treble" \stemUp <bes' f' as>16 [ \stemUp
        <bes f' as>16 ] \stemUp <bes f' as>8 [ \stemUp <bes f' as>8
        \stemUp <bes f' as>8 \stemUp <bes f' as>8 ] \clef "bass" | % 18
        \stemDown es,8 \clef "treble" \stemUp <bes' es g>16 [ \stemUp
        <bes es g>16 ] \stemUp <bes es g>8 [ \stemUp <bes es g>8 \stemUp
        <bes es g>8 \stemUp <bes es g>8 ] \clef "bass" \break | % 19
        \clef "bass" \stemUp bes,8 \clef "treble" \stemUp <bes' f' as>16
        [ \stemUp <bes f' as>16 ] \stemUp <bes f' as>8 [ \stemUp <bes f'
            as>8 \stemUp <bes f' as>8 \stemUp <bes f' as>8 ] |
        \barNumberCheck #20
        \stemUp <es g>8 [ \stemUp <bes d f as>8 ( \stemUp <es g>8 ) -. ]
        \stemUp <bes d f as>8 ( [ \stemUp <es g>8 ) -. ] r8 \clef "bass"
        ^ "Fine" \bar "||"
        \pageBreak | % 21
        \key as \major \clef "bass" \stemDown <as, c>8 [ \stemDown <es
            es'>8 \stemDown <as c>8 \stemDown <es es'>8 \stemDown <as c>8
        \stemDown <es es'>8 ] | % 22
        \stemDown <g des'>8 [ \stemDown <es es'>8 \stemDown <g des'>8
        \stemDown <es es'>8 \stemDown <g des'>8 \stemDown <es es'>8 ] | % 23
        \stemDown <as c>8 [ \stemDown <es es'>8 \stemDown <as c>8
        \stemDown <es es'>8 \stemDown <as c>8 \stemDown <es es'>8 ] | % 24
        \stemUp bes8 [ \stemUp <bes' es g>8 ] \stemUp bes,8 [ \clef
        "treble" \stemUp <bes' f' as>8 ] \stemUp <es g>8 r8 \clef "bass"
        \break | % 25
        \clef "bass" \stemDown <g, des'>8 [ \stemDown <es es'>8
        \stemDown <g des'>8 \stemDown <es es'>8 \stemDown <g des'>8
        \stemDown <es es'>8 ] | % 26
        \stemDown <g c>8 [ \stemDown <e e'>8 ] \stemDown <as c>8 [
        \stemDown <f f'>8 ] \stemDown <as c>8 [ \stemDown <f f'>8 ] s2.
        | % 28
        \stemDown <es as c>8 [ \stemDown <es as c>8 ] \stemDown <es g
            des'>8 [ \stemDown <es bes' des>8 ] \stemDown <as c>8 r8 }
    \break | % 29
    \stemUp <c,, c'>8 [ ^\f \stemUp <c c'>8 \stemUp <c c'>8 \stemUp <c
        c'>8 \stemUp <c c'>8 \stemUp <c c'>8 ] | \barNumberCheck #30
    \stemUp <f f'>8 [ \stemUp <e e'>8 \stemUp <f f'>8 \stemUp <g g'>8
    \stemUp <as as'>8 \stemUp <a a'>8 ] | % 31
    \stemDown <bes bes'>8 [ \stemDown <bes bes'>8 \stemDown <bes a'>8
    \stemDown <bes as'>8 \stemDown <bes g'>8 \stemDown <bes f'>8 ] | % 32
    \stemDown es4 r4 r4 \break | % 33
    \stemDown <as c>8 [ \stemDown <es es'>8 \stemDown <as c>8 \stemDown
    <es es'>8 \stemDown <as c>8 \stemDown <es es'>8 ] | % 34
    \stemDown <g des'>8 [ \stemDown <es es'>8 \stemDown <g des'>8
    \stemDown <es es'>8 \stemDown <g des'>8 \stemDown <es es'>8 ] | % 35
    \stemDown <as c>8 [ \stemDown <es es'>8 \stemDown <as c>8 \stemDown
    <es es'>8 \stemDown <as c>8 \stemDown <es es'>8 ] | % 36
    \stemUp bes8 [ \stemUp <bes' es g>8 ] \stemUp bes,8 [ \clef "treble"
    \stemUp <bes' f' as>8 ] \stemUp <es g>8 r8 \clef "bass" \break | % 37
    \clef "bass" \stemDown <g, des'>8 [ \stemDown <es es'>8 \stemDown <g
        des'>8 \stemDown <es es'>8 \stemDown <g des'>8 \stemDown <es
        es'>8 ] | % 38
    \stemDown <g c>8 [ \stemDown <e e'>8 ] \stemDown <as c>8 [ \stemDown
    <f f'>8 ] \stemDown <as c>8 [ \stemDown <f f'>8 ] s2. |
    \barNumberCheck #40
    \stemDown <es as c>8 [ \stemDown <es as c>8 ] \stemDown <es g des'>8
    [ \stemDown <es bes' des>8 ] \stemDown <as c>8 r8 ^ "D.C. al Fine"
    \bar "|."
    }

PartPOneVoiceThree =  \relative d {
    \repeat volta 2 {
        \repeat volta 2 {
            \clef "bass" \time 3/4 \key es \major s2. | % 2
            \stemDown <d d'>8 [ \stemDown <bes bes'>8 \stemDown <d d'>8
            \stemDown <bes bes'>8 \stemDown <d d'>8 \stemDown <bes bes'>8
            ] s2. | % 4
            \stemDown <c c'>8 [ \stemDown <es es'>8 \stemDown <c c'>8
            \stemDown <es es'>8 \stemDown <ces ces'>8 \stemDown <es es'>8
            ] s8 \clef "treble" s8*5 \clef "bass" \break | % 6
            \clef "bass" s8 \clef "treble^8" s8*5 \clef "bass" s8 \clef
            "treble" s8*11 \clef "bass" }
        s2. \break | \barNumberCheck #10
        s1*3 \break | % 14
        \stemDown <d d'>8 [ \stemDown <bes bes'>8 \stemDown <d d'>8
        \stemDown <bes bes'>8 \stemDown <d d'>8 \stemDown <bes bes'>8 ]
        s2. | % 16
        \stemDown <c c'>8 [ \stemDown <es es'>8 \stemDown <c c'>8
        \stemDown <es es'>8 \stemDown <ces ces'>8 \stemDown <es es'>8 ]
        s8 \clef "treble" s8*5 \clef "bass" s8 \clef "treble" s8*5 \clef
        "bass" \break | % 19
        \clef "bass" s8 \clef "treble" s8*11 \clef "bass" \bar "||"
        \pageBreak | % 21
        \key as \major \clef "bass" s8*21 \clef "treble" s4. \clef
        "bass" \break | % 25
        \clef "bass" s1*3 }
    \break | % 29
    s1*3 \break | % 33
    s8*21 \clef "treble" s4. \clef "bass" \break | % 37
    \clef "bass" s1*3 \bar "|."
    }

PartPOneVoiceSix =  \relative d {
    \repeat volta 2 {
        \repeat volta 2 {
            \clef "bass" \time 3/4 \key es \major s8*25 \clef "treble"
            s8*5 \clef "bass" \break | % 6
            \clef "bass" s8 \clef "treble^8" s8*5 \clef "bass" s8 \clef
            "treble" s8*11 \clef "bass" }
        | % 9
        \stemUp d8 [ \stemUp <f bes d>16 \stemUp <f bes d>16 ] \stemUp
        <f bes d>8 [ \stemUp <f bes d>8 ] \stemUp <f bes d>8 [ \stemUp
        <f bes d>8 ] \break | \barNumberCheck #10
        \stemUp es8 [ \stemUp <g bes es>8 \stemUp <g bes es>8 \stemUp <g
            bes es>8 \stemUp <g bes es>8 \stemUp <g bes es>8 ] | % 11
        \stemUp f8 [ \stemUp <c' es>8 \stemUp <c es>8 \stemUp <c es>8 ]
        \stemUp f,8 [ \stemUp <a c es>8 ] s1. \break | % 14
        s8*19 \clef "treble" s8*5 \clef "bass" s8 \clef "treble" s8*5
        \clef "bass" \break | % 19
        \clef "bass" s8 \clef "treble" s8*11 \clef "bass" \bar "||"
        \pageBreak | % 21
        \key as \major \clef "bass" s8*21 \clef "treble" s4. \clef
        "bass" \break | % 25
        \clef "bass" s1. | % 27
        \stemUp des,4 \stemUp d4 \stemUp des4 s2. }
    \break | % 29
    s1*3 \break | % 33
    s8*21 \clef "treble" s4. \clef "bass" \break | % 37
    \clef "bass" s1. | % 39
    \stemUp des4 \stemUp d4 \stemUp des4 s2. \bar "|."
    }

PartPOneVoiceSeven =  \relative d {
    \repeat volta 2 {
        \repeat volta 2 {
            \clef "bass" \time 3/4 \key es \major s8*25 \clef "treble"
            s8*5 \clef "bass" \break | % 6
            \clef "bass" s8 \clef "treble^8" s8*5 \clef "bass" s8 \clef
            "treble" s8*11 \clef "bass" }
        | % 9
        \stemDown d2. \break | \barNumberCheck #10
        \stemDown es2. | % 11
        \stemDown f2 \stemDown f4 s1. \break | % 14
        s8*19 \clef "treble" s8*5 \clef "bass" s8 \clef "treble" s8*5
        \clef "bass" \break | % 19
        \clef "bass" s8 \clef "treble" s8*11 \clef "bass" \bar "||"
        \pageBreak | % 21
        \key as \major \clef "bass" s8*21 \clef "treble" s4. \clef
        "bass" \break | % 25
        \clef "bass" s1. | % 27
        \stemDown des8 [ \stemDown <f bes>8 ] \stemDown des8 [ \stemDown
        <f bes>8 ] \stemDown des8 [ \stemDown <f as b>8 ] s2. }
    \break | % 29
    s1*3 \break | % 33
    s8*21 \clef "treble" s4. \clef "bass" \break | % 37
    \clef "bass" s1. | % 39
    \stemDown des8 [ \stemDown <f bes>8 ] \stemDown des8 [ \stemDown <f
        bes>8 ] \stemDown des8 [ \stemDown <f as b>8 ] s2. \bar "|."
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
                \context Voice = "PartPOneVoiceTwo" {  \voiceOne \PartPOneVoiceTwo }
                \context Voice = "PartPOneVoiceThree" {  \voiceTwo \PartPOneVoiceThree }
                \context Voice = "PartPOneVoiceSix" {  \voiceThree \PartPOneVoiceSix }
                \context Voice = "PartPOneVoiceSeven" {  \voiceFour \PartPOneVoiceSeven }
                >>
            >>
        
        >>
    \layout {}
    % To create MIDI output, uncomment the following line:
    %  \midi {\tempo 4 = 96 }
    }

