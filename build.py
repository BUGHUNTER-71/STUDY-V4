import os

root = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(root, 'src')


def source(name):
    """Prefer src/<name> when it exists, otherwise use the project root."""
    candidate = os.path.join(src, name)
    return candidate if os.path.exists(candidate) else os.path.join(root, name)


def read(name):
    with open(source(name), encoding='utf-8') as f:
        return f.read()


tpl = read('index.template.html')
css = read('app.css')
seed = read('seed.js')
app = read('app.js')

# avoid accidental script termination inside inline data
seed = seed.replace('</', '<\\/')
app = app.replace('</script>', '<\\/script>')

out = tpl.replace('/*__CSS__*/', css).replace('/*__SEED__*/', seed).replace('/*__APP__*/', app)
path = os.path.join(root, 'index.html')
with open(path, 'w', encoding='utf-8', newline='\n') as f:
    f.write(out)

print('built', path, os.path.getsize(path), 'bytes')
