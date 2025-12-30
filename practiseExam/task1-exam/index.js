const express = require('express')
const createError = require('http-errors')
const app = express();
app.use(express.json())

const PORT = process.env.PORT || 3000;


app.get('/:name', (req, res, next) => {

    let allowed = ['x', 'y', 'z']
    if (!allowed.includes(req.params.name)) {

        return next(createError(404, 'Not found'));
    }

    res.status(200).send({ success: 'ok' })
})



app.use((req, res, next) => {
    if (req.method !== 'GET') {
        return next(createError(405, 'Not allowed'));
    }
    return next(createError(404, 'Not found'));
})

app.use((error, req, res, next) => {
    const message = error.message || 'Internal server error';
    const status = error.status || 500;
    res.status(status).send({
        message: message,
        error: req.app.get('env') === 'develepment' ? error.stack : undefined
    })
})

app.listen(PORT, () => {
    console.log('Server started')
})