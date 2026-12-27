import test from 'node:test';
import assert from 'node:assert/strict';
import { stripComments } from '../src/comment-stripper.js';

const cases = [
  ['r', String.raw`value = r"# keep" # remove`, String.raw`value = r"# keep" `],
  ['b', String.raw`value = b"# keep" # remove`, String.raw`value = b"# keep" `],
  ['u', String.raw`value = u"# keep" # remove`, String.raw`value = u"# keep" `],
  ['f', String.raw`value = f"# keep {name}" # remove`, String.raw`value = f"# keep {name}" `],
  ['rf', String.raw`value = rf"# keep {name}" # remove`, String.raw`value = rf"# keep {name}" `],
  ['fr', String.raw`value = fr"# keep {name}" # remove`, String.raw`value = fr"# keep {name}" `],
  ['triple raw', String.raw`value = r"""# keep""" # remove`, String.raw`value = r"""# keep""" `],
  ['triple bytes', String.raw`value = b'''# keep''' # remove`, String.raw`value = b'''# keep''' `],
];
for (const [label,input,expected] of cases) test(`Python ${label} prefixed strings are preserved`,()=>assert.equal(stripComments(input,'python'),expected));
test('Python comments outside prefixed strings are still removed',()=>{
  assert.equal(stripComments('value = rf"# keep {name}" # remove\nnext = 1 # remove','python'),'value = rf"# keep {name}" \nnext = 1 ');
});

test('Python f-string expressions keep comments, nested quotes and format fields', () => {
  const values = [
    "f'{{#}} {d[\'a#b\']}'",
    'f"{row["#key"]}"',
    'f"{f"{name} # inside"}"',
    'rf"{value:#0{width}x} {{#literal}}"',
    'FR"{mapping["a"] # } " inside comment\r\n}"',
    'f"""{"""inner # text""" # }\n + suffix}"""',
    "f'''{ {'x': [1, 2]}['x'][0] # }\n}'''",
  ];
  for (const value of values) {
    assert.equal(stripComments(value + ' # remove\nnext = 1 # remove', 'python'), value + ' \nnext = 1 ', value);
  }
});

test('Unclosed Python f-string expressions preserve the remaining source', () => {
  const input = 'f"{values["#key"] # still in expression\n';
  assert.equal(stripComments(input, 'python'), input);
});
