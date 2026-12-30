\version "2.25.12"
% automatically converted by musicxml2ly from clara2.musicxml
\pointAndClickOff

%% additional definitions required by the score:
rf = #(make-dynamic-script "rf")

\header {
    title =  "polonaise_op1n2.mxl"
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
            \clef "treble" \time 3/4 \key c \major | % 1
            \stemUp g8 -1 _\mf \stemUp g4 -2 \stemUp a16 -1 [ \stemUp b16
            ] \acciaccatura { \stemUp d16 } \stemDown c16 [ \stemDown b16
            \stemDown c16 \stemDown d16 ] | % 2
            \acciaccatura { \stemUp dis16 ( } \stemDown e8 ) [
            \acciaccatura { \stemUp b16 ( } \stemDown c8 ) ] \stemUp g4
            ~ \once \omit TupletBracket
            \times 4/6  {
                \stemDown g16 ( [ \stemDown c16 \stemDown e16 \stemDown
                g16 \stemDown c16 \stemDown e16 ) ] }
            | % 3
            \stemDown g8 -. [ \stemDown f8 -. ] \stemDown d4. \stemDown
            dis8 \break | % 4
            \stemDown e16 [ \stemDown g,16 \stemDown d'16 \stemDown c16
            ] \stemDown b16 [ \stemDown a16 \stemDown g16 \stemDown f16
            ] \stemDown e16 [ \stemDown d16 \stemDown c16 \stemDown b16
            ] | % 5
            \stemUp a8 [ \stemUp a8 ~ ] \stemUp a16 [ \stemUp b16
            \stemUp a16 \stemUp gis16 ] \stemUp a16 [ \stemUp c16
            \stemUp b16 \stemUp a16 ] | % 6
            \acciaccatura { \stemUp ais16 } \stemUp b8 -. [
            \acciaccatura { \stemUp fisis16 } \stemUp gis8 -. ] \once
            \omit TupletBracket
            \times 4/6  {
                \stemDown e16 ( [ \stemDown gis16 \stemDown b16
                \stemDown e16 \stemDown gis16 \stemDown b16 ) ] }
            \stemDown d16 -4 [ \stemDown e16 -1 \stemDown gis16
            \stemDown b16 ] \break | % 7
            \stemDown d16 [ \stemDown c16 \stemDown b16 \stemDown a16 ]
            \stemDown gis16 [ \stemDown f16 \stemDown e16 \stemDown d16
            ] \stemUp c16 [ \stemUp b16 \stemUp a16 \stemUp gis16 ] | % 8
            \stemUp a16 [ \stemUp c16 \stemUp b16 \stemUp gis,16 ]
            \stemDown b'4 ( \stemDown a8 ) r8 }
        | % 9
        \times 4/6  {
            r16 \stemDown g,16 ( [ \stemDown b16 ] \stemDown d16 [
            \stemDown g16 \stemDown b16 ) ] }
        \stemDown d16 [ \stemDown b16 \stemDown f'16 \stemDown d16 ]
        \stemDown c16 [ \stemDown b16 \stemDown a16 \stemDown g16 ]
        \repeat volta 2 {
            \break | \barNumberCheck #10
            \stemDown g8 -. [ \stemDown e'8 -. ] \stemDown c4. ->
            \stemDown cis8 | % 11
            \stemDown d8 -. \stemDown d8. -> [ \stemDown e16 \stemDown d16
            \stemDown cis16 ] \stemDown d16 [ \stemDown e16 \stemDown c16
            \stemDown d16 ] | % 12
            \stemDown c4 ( \stemDown b4. ) \stemDown g8 | % 13
            \stemDown <g c g'>8 [ _\rf \stemDown <e' g>16 \stemDown <d
                f>16 ] \stemDown <c e>16 [ \stemDown <b d>16 \stemDown
            <a c>16 \stemDown <g, b>16 ] \stemDown <f' a>16 [ \stemDown
            <e g>16 \stemDown <d f>16 \stemDown <c e>16 ] \break | % 14
            \stemDown <a d f a>8 _\rf \stemDown <f'' a>16 [ \stemDown <e
                g>16 ] \stemDown <d f>16 [ \stemDown <c e>16 \stemDown
            <b d>16 \stemDown <a, c>16 ] \stemDown <g' b>16 [ \stemDown
            <f a>16 \stemDown <e g>16 \stemDown <d f>16 ] | % 15
            \stemDown <c e>8 [ _ "diminuendo" \stemDown <c e>8 \stemDown
            <c es>8 \stemDown <b d>8 \stemDown <g c g'>8 \stemDown <a c
                fis>8 ] | % 16
            \stemUp <g b d f>8. \arpeggio [ \arpeggio \arpeggio
            \arpeggio _\f \stemUp <f g b>16 ] \stemUp <f g b>4 ( \stemUp
            <e g c>8 ) r8 }
        \pageBreak ^ "Fine" | % 17
        \key f \major \acciaccatura { \stemUp a16 ( } \stemDown c8 ) ^
        "Trio." _ "Con delicatezza" ^ "" \stemDown c4 -> \stemDown f16 (
        [ \stemDown e16 ] \stemDown d16 [ \stemDown c16 \stemDown bes16
        \stemDown a16 ) ] | % 18
        \stemUp a8 -. \stemUp g4 -> \stemUp bes16 ( [ \stemUp a16 ]
        \stemUp g16 [ \stemUp f16 \stemUp e16 \stemUp d16 ) ] | % 19
        \stemUp c16 ( [ \stemUp e16 \stemUp g16 \stemUp bes16 ]
        \stemDown c16 [ \stemDown e16 \stemDown g16 \stemDown bes16 ]
        \stemDown c16 [ \stemDown e16 \stemDown g16 \stemDown bes16 ) ]
        | \barNumberCheck #20
        \acciaccatura { \stemUp bes16 } \stemDown a16 [ \stemDown g16
        \stemDown a16 \stemDown bes16 ] \stemDown c,8 \stemDown c,16 [
        \stemDown c16 \stemDown c8 \stemDown c8 ] \break | % 21
        \stemUp c8 [ \stemUp a8 ] \acciaccatura { \stemUp c16 ( }
        \stemDown f8 ) [ \stemDown f16 ( \stemDown e16 ) ] \stemDown d16
        ( [ \stemDown c16 ) \stemDown bes16 ( \stemDown a16 ) ] | % 22
        \stemUp a8 [ \stemUp g8 ] \acciaccatura { \stemUp g16 ( [
            \stemUp a16 ] } \stemUp bes4 ) ~ -> \stemUp bes16 [ \stemUp
        a16 \stemUp g16 \stemUp f16 ] | % 23
        \stemUp e16 [ \stemUp d16 \stemUp c16 \stemUp d16 ] \stemUp e16
        [ \stemUp f16 \stemUp g16 \stemUp a16 ] \stemDown bes16 [
        \stemDown c16 \stemDown d16 \stemDown e16 ] | % 24
        \stemDown f16 [ \stemDown c16 \stemDown a'16 d,32 \rest
        \stemDown c32 ] \stemDown g'4 ( \stemDown f8 ) r8 }
    \break | % 25
    \stemDown a4 ~ _\mf \stemDown a16 ( [ \stemDown bes16 \stemDown a16
    \stemDown bes16 ] \stemDown a16 [ \stemDown cis16 \stemDown e16
    \stemDown g16 ) ] \repeat volta 2 {
        | % 26
        \stemDown g4 \stemDown f4. \stemDown as,8 | % 27
        \stemDown g16. [ \stemDown as32 \stemDown g16. \stemDown as32 ]
        \stemDown g16. [ \stemDown as32 \stemDown g16. \stemDown as32 ]
        \stemDown g16 [ \stemDown b16 \stemDown d16 \stemDown f16 ] | % 28
        \stemDown f4 \stemDown e4. \stemDown c8 \break | % 29
        \acciaccatura { \stemUp f,16 ( [ \stemUp a16 \stemUp c16 ] }
        \stemDown f4. ) _\p \stemDown f16 [ \stemDown e16 ] \stemDown g16
        [ \stemDown f16 \stemDown c16 \stemDown a16 ] | \barNumberCheck
        #30
        \stemDown g4. \stemDown e'16 [ \stemDown d16 ] \stemDown bes16 [
        \stemDown g16 \stemDown f16 ( \stemDown d16 ) ] | % 31
        \stemDown c16 ( [ \stemDown f16 ) \stemDown a,16 ( \stemDown c16
        ] \stemDown f16 ) [ \stemDown f,16 ( \stemDown a16 \stemDown c16
        ) ] \stemUp c,16 [ \stemUp f16 \stemUp a16 \stemUp d16 ] | % 32
        \stemUp c16 [ \stemUp bes16 \stemUp g16 \stemUp e16 ] \stemUp e4
        ( \stemUp f8 ) r8 }
    ^ "D.C. al Fine" }

PartPOneVoiceTwo =  \relative c {
    \repeat volta 2 {
        \repeat volta 2 {
            \clef "bass" \time 3/4 \key c \major | % 1
            \stemDown c8 [ \stemDown <g' c e>8 \stemDown <g c e>8
            \stemDown <g c e>8 \stemDown <g c e>8 \stemDown <g c e>8 ] | % 2
            \stemDown c,8 [ \stemDown <g' c e>8 \stemDown <g c e>8
            \stemDown <g c e>8 \stemDown <g c e>8 \stemDown <g c e>8 ] | % 3
            \stemDown g,8 [ \stemDown <g' b f'>8 \stemDown <g b f'>8
            \stemDown <g b f'>8 \stemDown <g b f'>8 \stemDown <g b f'>8
            ] \break | % 4
            \stemDown c,8 [ \stemDown <g' c e>8 ] r4 r4 | % 5
            \stemDown <a, a'>8 [ \stemDown <a' c e>8 \stemDown <a c e>8
            \stemDown <a c e>8 \stemDown <a c e>8 \stemDown <a c e>8 ]
            s2. \break | % 7
            s2. | % 8
            \stemDown <e a c>8 [ \stemDown <e b' d>8 ] r8 \stemDown <e
                gis d'>8 ( [ \stemDown <a c>8 ) ] r8 }
        \repeat volta 2 {
            | % 9
            \stemDown g,8 [ ^\f \stemDown <g' b d f>8 \stemDown <g b d
                f>8 \stemDown <g b d f>8 \stemDown <g b d f>8 \stemDown
            <g b d f>8 ] \break | \barNumberCheck #10
            \stemDown c,8 [ \stemDown <g' c e>8 \stemDown <g c e>8
            \stemDown <g c e>8 \stemDown <g c e>8 \stemDown <g a e'>8 ]
            s4*9 \break | % 14
            \clef "treble" s1. | % 16
            \clef "bass" s2. }
        \pageBreak | % 17
        \key f \major r8 \stemUp a,8 -. [ \stemUp c8 -. \stemUp f8 -.
        \stemUp a8 -. ] r8 | % 18
        r8 \stemDown bes,8 -. [ \stemDown d8 -. \stemDown g8 -.
        \stemDown bes8 -. ] r8 s1. \break | % 21
        s4*9 | % 24
        \stemDown <c, f a>8 [ \stemDown <c f a>8 ] r8 \stemDown <c e
            bes'>8 ( [ \stemDown <f a>8 ) ] r8 }
    \break | % 25
    \repeat volta 2 {
        s1*3 \break | % 29
        \stemUp a,8 -. [ \stemUp c8 -. \stemUp f8 -. \stemUp a8 -. ] r4
        | \barNumberCheck #30
        \stemDown bes,8 -. [ \stemDown d8 -. \stemDown g8 -. \stemDown
        bes8 -. ] r8 \stemDown <b, f' as>8 -> | % 31
        \stemDown <c f a>4 \arpeggio \arpeggio \arpeggio r4 r4 s2. }
    }

PartPOneVoiceSix =  \relative e {
    \repeat volta 2 {
        \repeat volta 2 {
            \clef "bass" \time 3/4 \key c \major s4*9 \break | % 4
            s1. | % 6
            \stemUp e8 [ \stemUp <gis b d>8 \stemUp <gis b d>8 \stemUp
            <gis b d>8 \stemUp <gis b d>8 \stemUp <gis b d>8 ] \break | % 7
            \stemUp e8 [ \stemUp <gis b d>8 \stemUp <gis b d>8 \stemUp
            <gis b d>8 ] \stemUp e8 [ \stemUp <b' d>8 ] s2. }
        \repeat volta 2 {
            s2. \break | \barNumberCheck #10
            s2. | % 11
            \stemUp fis8 [ \stemUp <a c d>8 \stemUp <a c d>8 \stemUp <a
                c d>8 \stemUp <a c d>8 \stemUp <a c d>8 ] | % 12
            \stemUp f8 [ \stemUp <g b d>8 \stemUp <g b d>8 \stemUp <g b
                d>8 \stemUp <g b d>8 \stemUp <g b d>8 ] | % 13
            \stemUp e8 [ \stemUp <g c>8 \stemUp <g c>8 \stemUp <g c>8
            \stemUp <g c>8 \stemUp <g c>8 ] \break | % 14
            \clef "treble" \stemUp f8 [ \stemUp <a d>8 \stemUp <a d>8
            \stemUp <a d>8 \stemUp <a d>8 \stemUp <a d>8 ] | % 15
            \stemUp g'8 [ \stemUp g8 \stemUp fis8 \stemUp f8 \stemUp e8
            \stemUp es8 ] | % 16
            \clef "bass" s4 ^ "Fine" r8 \stemDown <g,, g'>8 [ \stemDown
            <c c'>8 ] r8 }
        \pageBreak | % 17
        \key f \major s1. | % 19
        \stemUp c8 [ \stemUp <e g bes>8 \stemUp <e g bes>8 \stemUp <e g
            bes>8 \stemUp <e g bes>8 \stemUp <e g bes>8 ] |
        \barNumberCheck #20
        \stemUp f8 [ \stemUp <a c>8 \stemUp <a c>8 ] r8 r4 \break | % 21
        \stemUp a,8 [ \stemUp <c f>8 \stemUp <c f>8 \stemUp <c f>8
        \stemUp <c f>8 \stemUp <c f>8 ] | % 22
        \stemUp bes8 [ \stemUp <d g>8 \stemUp <d g>8 \stemUp <d g>8
        \stemUp <d g>8 \stemUp <d g>8 ] | % 23
        \stemUp c'8 [ \stemUp b8 \stemUp bes8 \stemUp a8 ] \stemUp g8 [
        \stemUp bes8 ] s2. }
    \break | % 25
    \repeat volta 2 {
        \stemUp cis,8 [ \stemUp <e g a>8 \stemUp <e g a>8 \stemUp <e g
            a>8 \stemUp <e g a>8 \stemUp <e g a>8 ] | % 26
        \stemUp d8 [ \stemUp <f a>8 \stemUp <f a>8 \stemUp <f a>8 ]
        \stemUp <f as>4 -> | % 27
        \stemUp bes,8 [ \stemUp <d f g>8 \stemUp <d f g>8 \stemUp <d f
            g>8 \stemUp <d f g>8 \stemUp <d f g>8 ] | % 28
        \stemUp bes8 [ \stemUp <c e g>8 \stemUp <c e g>8 \stemUp <c e g>8
        \stemUp <c e g>8 \stemUp <c e g>8 ] \break | % 29
        s4*9 | % 32
        r8 ^ "D.C. al Fine" \stemDown <c g' bes>8 \stemUp c8 [ \stemUp
        <g' bes>8 ] \stemUp a8 r8 }
    }

PartPOneVoiceSeven =  \relative e {
    \repeat volta 2 {
        \repeat volta 2 {
            \clef "bass" \time 3/4 \key c \major s4*9 \break | % 4
            s1. | % 6
            \stemDown e2. \break | % 7
            \stemDown e2 \stemDown e4 s2. }
        \repeat volta 2 {
            s2. \break | \barNumberCheck #10
            s2. | % 11
            \stemDown fis2. | % 12
            \stemDown f2. | % 13
            \stemDown e2. \break | % 14
            \clef "treble" \stemDown f2. | % 15
            \stemDown g2. ( | % 16
            \clef "bass" \stemUp <g d'>8. ) [ \stemUp <g d'>16 ] s2 }
        \pageBreak | % 17
        \key f \major s1. | % 19
        \stemDown c,2. | \barNumberCheck #20
        \stemDown f4. r8 r4 \break | % 21
        \stemDown a,2. | % 22
        \stemDown bes2. | % 23
        \stemDown c2 \stemDown c4 s2. }
    \break | % 25
    \repeat volta 2 {
        \stemDown cis2. | % 26
        \stemDown d2 \stemDown c4 | % 27
        \stemDown bes2. | % 28
        \stemDown bes2. \break | % 29
        s2*5 \stemDown c4 \stemDown f8 r8 }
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
                \context Voice = "PartPOneVoiceSix" {  \voiceTwo \PartPOneVoiceSix }
                \context Voice = "PartPOneVoiceSeven" {  \voiceThree \PartPOneVoiceSeven }
                >>
            >>
        
        >>
    \layout {}
    % To create MIDI output, uncomment the following line:
    %  \midi {\tempo 4 = 91.9998 }
    }

