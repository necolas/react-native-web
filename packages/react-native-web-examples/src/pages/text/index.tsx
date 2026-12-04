import { type ReactNode, useState } from 'react';
import { Image, Text, type TextLayoutEvent, View } from 'react-native';

import Button from '../../shared/button';
import Example from '../../shared/example';

const Spacer = () => <View style={{ height: '1rem' }} />;

const Heading = ({ children }: { children: ReactNode }) => (
  <Text
    children={children}
    role="heading"
    style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '0.5rem' }}
  />
);

function Color() {
  return (
    <View>
      <Heading>color</Heading>
      <Text style={{ color: 'red' }}>Red color</Text>
      <Text style={{ color: 'blue' }}>Blue color</Text>
    </View>
  );
}

function FontFamily() {
  return (
    <View>
      <Heading>fontFamily</Heading>
      <Text style={{ fontFamily: 'Cochin' }}>Cochin</Text>
      <Text
        style={{
          fontFamily: 'Cochin',
          fontWeight: 'bold'
        }}
      >
        Cochin bold
      </Text>
      <Text style={{ fontFamily: 'Helvetica' }}>Helvetica</Text>
      <Text style={{ fontFamily: 'Helvetica', fontWeight: 'bold' }}>
        Helvetica bold
      </Text>
      <Text style={{ fontFamily: 'Verdana' }}>Verdana</Text>
      <Text
        style={{
          fontFamily: 'Verdana',
          fontWeight: 'bold'
        }}
      >
        Verdana bold
      </Text>
    </View>
  );
}

function FontSize() {
  return (
    <View>
      <Heading>fontSize</Heading>
      <Text style={{ fontSize: 23 }}>Size 23</Text>
      <Text style={{ fontSize: 8 }}>Size 8</Text>
    </View>
  );
}

function FontStyle() {
  return (
    <View>
      <Heading>fontStyle</Heading>
      <Text style={{ fontStyle: 'normal' }}>Normal text</Text>
      <Text style={{ fontStyle: 'italic' }}>Italic text</Text>
    </View>
  );
}

function FontVariant() {
  return (
    <View>
      <Heading>fontVariant</Heading>
      <Text style={{ fontVariant: 'small-caps' }}>Small Caps{'\n'}</Text>
      <Text
        style={{
          fontVariant: 'oldstyle-nums'
        }}
      >
        Old Style nums 0123456789{'\n'}
      </Text>
      <Text
        style={{
          fontVariant: 'lining-nums'
        }}
      >
        Lining nums 0123456789{'\n'}
      </Text>
      <Text style={{ fontVariant: 'tabular-nums' }}>
        Tabular nums{'\n'}
        1111{'\n'}
        2222{'\n'}
      </Text>
      <Text style={{ fontVariant: 'proportional-nums' }}>
        Proportional nums{'\n'}
        1111{'\n'}
        2222{'\n'}
      </Text>
    </View>
  );
}

function FontWeight() {
  return (
    <View>
      <Heading>fontWeight</Heading>
      <Text style={{ fontSize: 20, fontWeight: '100' }}>
        Move fast and be ultralight
      </Text>
      <Text style={{ fontSize: 20, fontWeight: '200' }}>
        Move fast and be light
      </Text>
      <Text style={{ fontSize: 20, fontWeight: 'normal' }}>
        Move fast and be normal
      </Text>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>
        Move fast and be bold
      </Text>
      <Text style={{ fontSize: 20, fontWeight: '900' }}>
        Move fast and be ultrabold
      </Text>
    </View>
  );
}

function LetterSpacing() {
  return (
    <View>
      <Heading>letterSpacing</Heading>
      <Text style={{ letterSpacing: 0 }}>letterSpacing = 0</Text>
      <Text style={{ letterSpacing: 2, marginTop: 5 }}>letterSpacing = 2</Text>
      <Text style={{ letterSpacing: 9, marginTop: 5 }}>letterSpacing = 9</Text>
      <View style={{ flexDirection: 'row' }}>
        <Text
          style={{
            fontSize: 12,
            letterSpacing: 2,
            backgroundColor: 'fuchsia',
            marginTop: 5
          }}
        >
          With size and background color
        </Text>
      </View>
      <Text style={{ letterSpacing: -1, marginTop: 5 }}>
        letterSpacing = -1
      </Text>
      <Text
        style={{ letterSpacing: 3, backgroundColor: '#dddddd', marginTop: 5 }}
      >
        [letterSpacing = 3]
        <Text style={{ letterSpacing: 0, backgroundColor: '#bbbbbb' }}>
          [Nested letterSpacing = 0]
        </Text>
        <Text style={{ letterSpacing: 6, backgroundColor: '#eeeeee' }}>
          [Nested letterSpacing = 6]
        </Text>
      </Text>
    </View>
  );
}

function LineHeight() {
  return (
    <View>
      <Heading>lineHeight</Heading>
      <Text style={{ lineHeight: 35 }}>
        A lot of space should display between the lines of this long passage as
        they wrap across several lines. A lot of space should display between
        the lines of this long passage as they wrap across several lines.
      </Text>
    </View>
  );
}

function TextAlign() {
  return (
    <View>
      <Heading>textAlign</Heading>
      <Text>auto (default) - english LTR</Text>
      <Text>
        {'\u0623\u062D\u0628 \u0627\u0644\u0644\u063A\u0629 ' +
          '\u0627\u0644\u0639\u0631\u0628\u064A\u0629 auto (default) - arabic ' +
          'RTL'}
      </Text>
      <Text style={{ textAlign: 'left' }}>
        left left left left left left left left left left left left left left
        left
      </Text>
      <Text style={{ textAlign: 'center' }}>
        center center center center center center center center center center
        center
      </Text>
      <Text style={{ textAlign: 'right' }}>
        right right right right right right right right right right right right
        right
      </Text>
      <Text style={{ textAlign: 'justify' }}>
        justify: this text component{"'"}s contents are laid out with
        "textAlign: justify" and as you can see all of the lines except the last
        one span the available width of the parent container.
      </Text>
    </View>
  );
}

function TextDecoration() {
  return (
    <View>
      <Heading>textDecoration</Heading>
      <Text
        style={{
          textDecorationLine: 'underline',
          textDecorationStyle: 'solid'
        }}
      >
        Solid underline
      </Text>
      <Text
        style={{
          textDecorationLine: 'underline',
          textDecorationStyle: 'double',
          textDecorationColor: '#ff0000'
        }}
      >
        Double underline with custom color
      </Text>
      <Text
        style={{
          textDecorationLine: 'underline',
          textDecorationStyle: 'dashed',
          textDecorationColor: '#9CDC40'
        }}
      >
        Dashed underline with custom color
      </Text>
      <Text
        style={{
          textDecorationLine: 'underline',
          textDecorationStyle: 'dotted',
          textDecorationColor: 'blue'
        }}
      >
        Dotted underline with custom color
      </Text>
      <Text style={{ textDecorationLine: 'none' }}>None textDecoration</Text>
      <Text
        style={{
          textDecorationLine: 'line-through',
          textDecorationStyle: 'solid'
        }}
      >
        Solid line-through
      </Text>
      <Text
        style={{
          textDecorationLine: 'line-through',
          textDecorationStyle: 'double',
          textDecorationColor: '#ff0000'
        }}
      >
        Double line-through with custom color
      </Text>
      <Text
        style={{
          textDecorationLine: 'line-through',
          textDecorationStyle: 'dashed',
          textDecorationColor: '#9CDC40'
        }}
      >
        Dashed line-through with custom color
      </Text>
      <Text
        style={{
          textDecorationLine: 'line-through',
          textDecorationStyle: 'dotted',
          textDecorationColor: 'blue'
        }}
      >
        Dotted line-through with custom color
      </Text>
      <Text style={{ textDecorationLine: 'underline line-through' }}>
        Both underline and line-through
      </Text>
    </View>
  );
}

function TextShadow() {
  return (
    <View>
      <Heading>textShadow*</Heading>
      <Text
        style={{
          fontSize: 20,
          textShadow: '2px 2px 1px #00cccc'
        }}
      >
        Text shadow example
      </Text>
    </View>
  );
}

type Line = TextLayoutEvent['nativeEvent']['lines'];

function TextLayout() {
  const [lines, setLines] = useState<Line>([]);
  const [wide, setWide] = useState(false);

  return (
    <View>
      <Heading>onTextLayout</Heading>

      <View style={{ alignItems: 'flex-start', marginBottom: 10 }}>
        <Button
          onPress={() => setWide((value) => !value)}
          title="Toggle width"
        />
      </View>

      <View style={{ width: wide ? 300 : 200 }}>
        <Text onTextLayout={(e) => setLines(e.nativeEvent.lines)}>
          Each line of this text gets a red box from the onTextLayout event.
          Toggle the width to see the lines change.
        </Text>

        {lines.map((line) => (
          <View
            key={line.y}
            pointerEvents="none"
            style={{
              borderColor: 'red',
              borderWidth: 1,
              height: line.height,
              left: line.x,
              position: 'absolute',
              top: line.y,
              width: line.width
            }}
          />
        ))}
      </View>

      {lines.map((line, index) => (
        <Text key={line.y} style={{ color: 'gray', marginTop: 5 }}>
          {`${index}: ${JSON.stringify(line.text)} (${Math.round(line.width)}x${Math.round(line.height)})`}
        </Text>
      ))}
    </View>
  );
}

function LineExample({
  description,
  children
}: {
  children: ReactNode;
  description: string;
}) {
  return (
    <View style={{ marginTop: 20 }}>
      <Text style={{ color: 'gray', marginBottom: 5 }}>{description}</Text>

      <View
        style={{
          borderWidth: 2,
          borderColor: 'black',
          width: 200
        }}
      >
        {children}
      </View>
    </View>
  );
}

export default function TextPage() {
  return (
    <Example title="Text">
      <View style={{ maxWidth: 500 }}>
        <Text>
          Text wraps across multiple lines by default. Text wraps across
          multiple lines by default. Text wraps across multiple lines by
          default. Text wraps across multiple lines by default.
        </Text>

        <Spacer />

        <Text>
          (Text inherits styles from parent Text elements,
          <Text style={{ fontWeight: 'bold' }}>
            {'\n  '}
            (for example this text is bold
            <Text style={{ fontSize: 11, color: '#527fe4' }}>
              {'\n    '}
              (and this text inherits the bold while setting size and color)
            </Text>
            {'\n  '})
          </Text>
          {'\n'})
        </Text>

        <Spacer />

        <Text style={{ opacity: 0.7 }}>
          (Text opacity
          <Text>
            {'\n  '}
            (is inherited
            <Text style={{ opacity: 0.7 }}>
              {'\n    '}
              (and accumulated
              <Text style={{ backgroundColor: '#ffaaaa' }}>
                {'\n      '}
                (and also applies to the background)
              </Text>
              {'\n    '})
            </Text>
            {'\n  '})
          </Text>
          {'\n'})
        </Text>

        <Spacer />

        <Text>
          This text contains an inline blue view{' '}
          <View
            style={{ width: 25, height: 25, backgroundColor: 'steelblue' }}
          />{' '}
          and an inline image{' '}
          <Image
            resizeMode="cover"
            source={{ uri: process.env.basePath + '/image/hawk.png' }}
            style={{ width: 30, height: 11 }}
          />
          .
        </Text>

        <Spacer />

        <Text>
          This text contains a view{' '}
          <View style={{ borderColor: 'red', borderWidth: 1 }}>
            <Text style={{ borderColor: 'blue', borderWidth: 1 }}>
              which contains
            </Text>
            <Text style={{ borderColor: 'green', borderWidth: 1 }}>
              another text.
            </Text>
            <Text style={{ borderColor: 'yellow', borderWidth: 1 }}>
              And contains another view
              <View style={{ borderColor: 'red', borderWidth: 1 }}>
                <Text style={{ borderColor: 'blue', borderWidth: 1 }}>
                  which contains another text!
                </Text>
              </View>
            </Text>
          </View>{' '}
          And then continues as text.
        </Text>

        <Text>
          This text is <Text style={{ fontWeight: 'bold' }}>selectable</Text> if
          you click-and-hold.
        </Text>
        <Text>
          This text is{' '}
          <Text style={{ fontWeight: 'bold', userSelect: 'none' }}>
            not selectable
          </Text>{' '}
          if you click-and-hold.
        </Text>

        <View style={{ paddingVertical: 20 }}>
          <LineExample description="With no line breaks, text is limited to 2 lines.">
            <Text numberOfLines={2}>
              {
                'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'
              }
            </Text>
          </LineExample>

          <LineExample description="With line breaks, text is limited to 2 lines.">
            <Text numberOfLines={2}>
              {
                'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.\nUt enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.\nDuis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.\nExcepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'
              }
            </Text>
          </LineExample>

          <LineExample description="With no line breaks, text is limited to 1 line.">
            <Text numberOfLines={1}>
              {
                'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'
              }
            </Text>
          </LineExample>

          <LineExample description="With line breaks, text is limited to 1 line.">
            <Text numberOfLines={1}>
              {
                'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.\nUt enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.\nDuis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.\nExcepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'
              }
            </Text>
          </LineExample>

          <LineExample description="With very long word, text is limited to 1 line and long word is truncated.">
            <Text numberOfLines={1}>
              goal aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
            </Text>
          </LineExample>

          <LineExample description="With space characters within adjacent truncated lines">
            <View style={{ display: 'flex', flexDirection: 'row' }}>
              <Text numberOfLines={1}>
                <Text>Spaces </Text>
                <Text>between</Text>
                <Text> words</Text>
              </Text>
            </View>
            <View style={{ display: 'flex', flexDirection: 'row' }}>
              <Text>Spaces </Text>
              <Text>between</Text>
              <Text> words</Text>
            </View>
          </LineExample>
        </View>

        <View>
          <Color />
          <Spacer />

          <FontFamily />
          <Spacer />

          <FontSize />
          <Spacer />

          <FontStyle />
          <Spacer />

          <FontVariant />
          <Spacer />

          <FontWeight />
          <Spacer />

          <LetterSpacing />
          <Spacer />

          <LineHeight />
          <Spacer />

          <TextAlign />
          <Spacer />

          <TextDecoration />
          <Spacer />

          <TextShadow />
          <Spacer />

          <TextLayout />
        </View>
      </View>
    </Example>
  );
}
