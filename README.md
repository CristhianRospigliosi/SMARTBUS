# SmartBus

Proyecto universitario SmartBus.

## Descargar el proyecto

### 1. Clonar el repositorio

Abrir una terminal y ejecutar:

```bash
git clone URL_DEL_REPOSITORIO
```

Luego entrar a la carpeta:

```bash
cd smartbus
```

### 2. Actualizar el proyecto

Antes de empezar a trabajar, descargar los últimos cambios:

```bash
git pull origin master
```

### 3. Crear una rama para trabajar

Antes de hacer cambios, crear una rama propia:

```bash
git checkout -b nombre-de-tu-rama
```

Por ejemplo:

```bash
git checkout -b juan
```

### 4. Después de trabajar

Ver los cambios:

```bash
git status
```

Agregar los cambios:

```bash
git add .
```

Crear el commit:

```bash
git commit -m "descripción de los cambios"
```

Subir la rama:

```bash
git push origin nombre-de-tu-rama
```

Por ejemplo:

```bash
git push origin juan
```

### 5. Para obtener cambios de otros compañeros

Volver a la rama principal:

```bash
git checkout master
```

Actualizar:

```bash
git pull origin master
```

Si necesitas actualizar tu propia rama con los cambios de `master`:

```bash
git checkout nombre-de-tu-rama
git merge master
```

## Importante

No subir archivos personales, contraseñas, archivos `.env`, `node_modules` ni otros archivos que estén incluidos en `.gitignore`.
