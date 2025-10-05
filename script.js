const { Telegraf, Markup, Scenes} = require ('telegraf');
const {session} = require('telegraf/session');
//const fetch = require ('node-fetch');
const db = require ('./database') ;
// Замените 'YOUR_BOT_TOKEN' на токен вашего бота
const BOT_TOKEN = '';
const moment = require('moment');
// Замените 'YOUR_ADMIN_CHAT_ID' на chat ID администратора
const ADMIN_CHAT_ID = ;

const bot = new Telegraf(BOT_TOKEN);

   //const bot = new Telegraf(process.env.BOT_TOKEN);
   bot.use(session()); // Вызов session() как функцию
   const stage = new Scenes.Stage([autoWashScene, carpetCleaningScene, appointmentScene]);
   bot.use(stage.middleware());

const autoWashScene = new Scenes.WizardScene('auto_wash',[]);
const appointmentScene = new Scenes.WizardScene('appointment_scene',[]);
const carpetCleaningScene = new Scenes.WizardScene('carpet_cleaning',[]);


// Функция для отображения главного меню с кнопками
function showMainMenu(ctx) {
    ctx.reply('Выберите действие:', Markup.inlineKeyboard([
        Markup.button.callback('Стирка ковров', 'carpet_cleaning'),
        Markup.button.callback('Мойка авто', 'auto_wash'),
        Markup.button.callback('Инфо', 'info2'),
    ]));
}

async function geocodeAddress(address){
    const url1 = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`;
    const userAgent = ' TelegramBot(AutoCrystall)';

    try {
        const response = await fetch(url1, {
            headers: {
                'User-Agent': userAgent
            }
        });
        const data = await response.json();

        if (data && data.length > 0) {
            return {
                latitude: parseFloat(data[0].lat),
                longitude: parseFloat(data[0].lon)
            };
        } else{
            console.log('Адрес не найден');
            return null;
        }
    } catch (error){
        console.error('Ошибка гкокодирования:', error);
        return null;
    }
}

// Обработчик команды /start
bot.start((ctx) => {
    const telegramId = ctx.from.id;
    const username = ctx.from.username;
    const firstName = ctx.from.first_name;
    const lastName = ctx.from.last_name;

    // Проверка, существует ли пользователь в базе данных
    db.get(`SELECT * FROM users WHERE telegramId = ?`, [telegramId], (err, row) => {
        if (err) {
            console.error(err.message);
            return ctx.reply('Произошла ошибка при работе с базой данных.');
        }

        if (row) {
            // Пользователь уже существует
            ctx.reply(`Привет, ${firstName}! Рад снова тебя видеть.`);
        } else {
            // Пользователь не существует, добавляем его в базу данных
            db.run(
                `INSERT INTO users (telegramId, username, firstName, lastName) VALUES (?, ?, ?, ?)`,
                [telegramId, username, firstName, lastName],
                (err) => {
                    if (err) {
                        console.error(err.message);
                        return ctx.reply('Произошла ошибка при добавлении пользователя в базу данных.');
                    }

                    ctx.reply(`Привет, ${firstName}! Добро пожаловать!`);
                }
            );
        }

        // Отображаем главное меню после завершения работы с базой данных
        showMainMenu(ctx);
    });
});

// Структура данных для услуг мойки авто
const carWashService = [
    {
        name: 'Мойка кузова',
        sedan: 1400,
        crossover: 1500,
        bus: 1700,
    },
    {
        name: 'Уборка салона',
        sedan: 600,
        crossover: 950,
        bus: 950,
    },
    {
        name: 'Уборка багажника',
        sedan: 200,
        crossover: 200,
        bus: 200/500,
    },
    {
        name: 'Полировка пластика',
        sedan: 600,
        crossover: 600,
        bus: 600,
    },
    {
        name: 'Кондиционер кожи',
        sedan: 2000,
        crossover: 2000,
        bus: 2000,
    },
    {
        name: 'Воск',
        sedan: 300,
        crossover: 400,
        bus: 400,
    },
    {
        name: 'Кварц',
        sedan: 1000,
        crossover: 1000,
        bus: 1000,
    },
    {
        name: 'Полимер',
        sedan: 1500,
        crossover: 1500,
        bus: 1500,
    },
    {
        name: 'Мойка двигателя',
        sedan: 400,
        crossover: 450,
        bus: 500,
    },
    {
        name: 'Чернение резины',
        sedan: 400,
        crossover: 400,
        bus: 400,
    },
    {
        name: 'Полная химчистка',
        sedan: 18000,
        crossover: 20000,
        bus: 25000,
    },
    {
        name: 'Экспресс мойка',
        sedan: 150,
        crossover: 800,
        bus: 220,
    },
    {
        name: 'Облив',
        sedan: 100,
        crossover: 120,
        bus: 150,
    }
];

// Создаем обработчик для команды /info
bot.command('info2', async (ctx) => {
    console.log('Команда /info2 вызвана');
    try {
            const googleMapsLink = `https://www.google.com/maps?q=${39.306099},${48.535559}`;
            const yandexMapsLink = `https://yandex.ru/maps/?pt=${48.535559},${39.306099}&z=17&l=map`;
    } catch (error) {
        console.error('Ошибка при отправке клавиатуры:', error);
    }
});

// Обработчик для callback_data 'show_nomer'
bot.action('sn', async (ctx) => {
    try {
        await ctx.answerCbQuery(); // Отвечаем на callback_query, чтобы убрать "часики"
        await ctx.reply('Контактный номер: +79591929933');
    } catch (error) {
        console.error('Ошибка при обработке show_nomer:', error);
    }
});

const LUGANSK_LATITUDE = 48.535559;
const LUGANSK_LONGITUDE = 39.306099;
const DESTINATION_NAME = encodeURIComponent('г. Луганск, ул. Магистральная 1В');

// Создаем обработчик для команды /info2 и для кнопки "Инфо2"
const info2Handler = async (ctx) => {
    try {
        const googleMapsLink = `https://www.google.com/maps/dir/?api=1&destination=${LUGANSK_LATITUDE},${LUGANSK_LONGITUDE}&destination_place_id=${DESTINATION_NAME}`;
        const yandexMapsLink = `https://yandex.ru/maps/?rtext=~${LUGANSK_LATITUDE},${LUGANSK_LONGITUDE}`;

        await ctx.reply('Инфо2:', Markup.inlineKeyboard([
            [Markup.button.callback('Контактный номер:+79591929933', 'show_number')], // Явно указываем тип кнопки
            [Markup.button.url('Юр.адрес: Google Maps', `https://www.google.com/maps?q=${LUGANSK_LATITUDE},${LUGANSK_LONGITUDE}`)], // Явно указываем тип кнопки
            [Markup.button.url('Навигатор: Google Maps', googleMapsLink)], // Явно указываем тип кнопки
            [Markup.button.url('Навигатор: Yandex Maps', yandexMapsLink)], // Явно указываем тип кнопки
        ]));
    } catch (error) {
        console.error('Ошибка при отправке клавиатуры:', error);
    }
};

bot.command('info2', info2Handler);
bot.action('info2', async (ctx) => {
    await ctx.answerCbQuery();
    await info2Handler(ctx);
});

// Обработчик для callback_data 'show_number'
bot.action('show_number', async (ctx) => {
    try {
        await ctx.answerCbQuery();
        await ctx.reply('Контактный номер: +79591929933');
    } catch (error) {
        console.error('Ошибка при обработке show_number:', error);
    }
});

// 1. Данные об услугах и ценах (определяем ВНЕ сцены)
const carWashServices = [
    { name: 'Мойка кузова', sedan: 1400, crossover: 1500, bus: 1700 },
    { name: 'Уборка салона', sedan: 600, crossover: 950, bus: 950 },
    { name: 'Уборка багажника', sedan: 200, crossover: 200, bus: 500 }, // Исправлено 200/500
    { name: 'Полировка пластика', sedan: 600, crossover: 600, bus: 600 },
    { name: 'Кондиционер кожи', sedan: 2000, crossover: 2000, bus: 2500 },
    { name: 'Воск', sedan: 300, crossover: 300, bus: 300 },
    { name: 'Кварц', sedan: 1000, crossover: 1000, bus: 1500 }, // Исправлено 100
    { name: 'Полимер', sedan: 1500, crossover: 1500, bus: '-' },
    { name: 'Мойка двигателя', sedan: 400, crossover: 450, bus: 500 },
    { name: 'Чернение резины', sedan: 400, crossover: 400, bus: 400 },
    { name: 'Полная химчистка', sedan: 18000, crossover: 20000, bus: 20000 },
    { name: 'Экспресс мойка', sedan: 700, crossover: 800, bus: 1000 },
    { name: 'Облив', sedan: 350, crossover: 400, bus: 700 }
];

// 2. Создаем сцену мойки авто

    // Шаг 1: Запрос номера телефона
    async (ctx) => {
        await ctx.reply('Пожалуйста, введите ваш номер телефона:');
        return ctx.wizard.next();
    },

    // Шаг 2: Проверка номера телефона
    async (ctx) => {
        const phoneNumber = ctx.message.text;
        if (!/^\+?\d{10,15}$/.test(phoneNumber)) {
            await ctx.reply('Неверный формат номера телефона. Пожалуйста, введите номер в формате +7XXXXXXXXXX:');
            return;
        }

        ctx.session.phoneNumber = phoneNumber;
        await ctx.reply(`Спасибо! Ваш номер телефона: ${phoneNumber}. Теперь, пожалуйста, выберите тип кузова:`, Markup.inlineKeyboard([
            Markup.button.callback('Седан', 'body_sedan'),
            Markup.button.callback('Кроссовер', 'body_crossover'),
            Markup.button.callback('Бус', 'body_bus')
        ]));
        return ctx.wizard.next();
    },

        // Шаг 3: Выбор типа кузова
    async (ctx) => {
        if (ctx.callbackQuery) {
            const bodyType = ctx.callbackQuery.data.replace('body_', '');
            if (['sedan', 'crossover', 'bus'].includes(bodyType)) { // Проверяем, что это тип кузова
                ctx.session.bodyType = bodyType;
                try {
                    await ctx.editMessageText(`Вы выбрали тип кузова: ${bodyType}.`);
                } catch (error) {
                    console.warn("Message was probably edited before:", error);
                }

                // ***ОТПРАВЛЯЕМ КЛАВИАТУРУ ПЕРЕД ПЕРЕХОДОМ К ШАГУ 4***
                // Инициализируем selectedServices (если это первый раз)
                ctx.session.selectedServices = ctx.session.selectedServices || [];

                // Функция для создания клавиатуры услуг (скопируй из ШАГА 4)
                const createServicesKeyboard = () => {
                    const keyboard = carWashServices.map(service => {
                        const isSelected = ctx.session.selectedServices.includes(service.name);
                        const buttonText = isSelected ? `✅ ${service.name}` : service.name; // Добавляем галочку для выбранных
                        return [Markup.button.callback(buttonText, `service_${service.name}`)];
                    });

                    keyboard.push([Markup.button.callback('Завершить выбор', 'finish_services')]);
                    return Markup.inlineKeyboard(keyboard);
                };

                // Отправляем клавиатуру
                await ctx.reply('Выберите услуги:', createServicesKeyboard());

                return ctx.wizard.next(); // Переходим к шагу выбора услуг
            } else {
                return ctx.scene.leave(); // Если нажата не кнопка типа кузова - выходим
            }
        } else {
            await ctx.reply('Пожалуйста, выберите тип кузова, нажав на кнопку.');
            return ctx.scene.leave();
        }
    },


        // Шаг 4: Выбор услуг
    async (ctx) => {
        // Инициализация выбранных услуг (если еще не инициализированы)
        ctx.session.selectedServices = ctx.session.selectedServices || [];

        // Функция для создания клавиатуры услуг
        const createServicesKeyboard = () => {
            const keyboard = carWashServices.map(service => {
                const isSelected = ctx.session.selectedServices.includes(service.name);
                const buttonText = isSelected ? `✅ ${service.name}` : service.name; // Добавляем галочку для выбранных
                return [Markup.button.callback(buttonText, `service_${service.name}`)];
            });

            keyboard.push([Markup.button.callback('Завершить выбор', 'finish_services')]);
            return Markup.inlineKeyboard(keyboard);
        };

        // Отправляем клавиатуру услуг (если это первый вызов шага)
        if (!ctx.callbackQuery) {
            await ctx.reply('Выберите услуги:', createServicesKeyboard());
            return;
        }

        // Обрабатываем нажатия на кнопки услуг
        if (ctx.callbackQuery.data.startsWith('service_')) {
            const serviceName = ctx.callbackQuery.data.replace('service_', '');
            const isSelected = ctx.session.selectedServices.includes(serviceName);

            if (isSelected) {
                // Удаляем услугу из выбранных
                ctx.session.selectedServices = ctx.session.selectedServices.filter(name => name !== serviceName);
            } else {
                // Добавляем услугу в выбранные
                ctx.session.selectedServices.push(serviceName);
            }

            // Обновляем сообщение с клавиатурой
            try {
                await ctx.editMessageText('Выберите услуги:', createServicesKeyboard());
            } catch (error) {
                console.warn("Message was probably edited before:", error);
            }
            return; // Не переходим к следующему шагу, ждем следующий выбор
        }

        // Обрабатываем завершение выбора услуг
        if (ctx.callbackQuery.data === 'finish_services') {
            await ctx.answerCbQuery();

            const selectedServicesText = ctx.session.selectedServices.join(', ');

             // Предлагаем выбрать дату и время
        await ctx.reply('Вы завершили выбор услуг.  Теперь выберите дату и время:', Markup.inlineKeyboard([
            Markup.button.callback('Выбрать дату и время 📅', 'select_datetime')
        ])
    );
        return ctx.wizard.next(); 
    }
},

    //шаг 5 Обрабатываем нажатие "Выбрать дату и время"
    async(ctx) => {
    if (ctx.callbackQuery.data === 'select_datetime') {
        await ctx.answerCbQuery();
        await ctx.scene.leave(); // Выходим из сцены
        await ctx.scene.enter('appointment_scene');

    }
},       
        
// 4. Обработчик команды /autowash
bot.command('autowash', async (ctx) => {
    ctx.session.selectedServices = []; // Ensure selectedServices is initialized before starting the scene
    await ctx.scene.enter('auto_wash'); // Запускаем сцену auto_wash

})

// Функция для создания клавиатуры выбора даты
function createDateKeyboard() {
    const today = moment();
    const keyboard = [];
    for (let i = 0; i < 7; i++) {
        const date = today.clone().add(i, 'days');
        const dateString = date.format('DD.MM'); // Изменил формат
        keyboard.push([Markup.button.callback(dateString, `date_${date.format('MMDD')}`)]);
    }
    return Markup.inlineKeyboard(keyboard);
}

// Создаем сцену appointment_scene

    // Шаг 1: Выбор даты
    async (ctx) => {
        await ctx.reply('Выберите дату:', { reply_markup: createDateKeyboard().reply_markup });
        return ctx.wizard.next(); // Переходим к следующему шагу
    },
    // Шаг 2: Выбор времени
    async (ctx) => {
        if (ctx.callbackQuery && ctx.callbackQuery.data.startsWith('date_')) {
            const selectedDate = ctx.callbackQuery.data.split('_')[1];
            ctx.session.appointment = ctx.session.appointment || {};
            ctx.session.appointment.date = selectedDate;
            await ctx.answerCbQuery(`Вы выбрали дату: ${selectedDate}`);
            await ctx.reply(`Вы выбрали дату: ${selectedDate}. Теперь выберите время:`, {
                reply_markup: {
                    inline_keyboard: [
                        [{ text: '9:00', callback_data: 'time_9' }],
                        [{ text: '10:00', callback_data: 'time_10' }],
                        [{ text: '11:00', callback_data: 'time_11' }],
                        [{ text: '12:00', callback_data: 'time_12' }],
                        [{ text: '13:00', callback_data: 'time_13' }],
                        [{ text: '14:00', callback_data: 'time_14' }],
                        [{ text: '15:00', callback_data: 'time_15' }],
                        [{ text: '16:00', callback_data: 'time_16' }],
                        [{ text: '17:00', callback_data: 'time_17' }],
                        [{ text: '18:00', callback_data: 'time_18' }],
                        [{ text: '19:00', callback_data: 'time_19' }],
                    ],
                },
            });
            return ctx.wizard.next(); // Переходим к следующему шагу
        } else {
            // Если callbackQuery не относится к дате, повторяем шаг
                        await ctx.reply('Пожалуйста, выберите дату из предложенных.');
            return ctx.wizard.repeat();
        }
    },
    // Шаг 3: Подтверждение и отправка
    // Отправляем сообщение администратору (код из твоего примера)
            async (ctx) => {
    // Проверяем, что есть данные о дате и времени
    if (ctx.session.selectedDateTime) {

            try {
                const userLink = `${ctx.from.first_name} ${ctx.from.last_name || ''}`;
                const messageToAd = `Новый заказ от пользователя ${userLink}:\nТип кузова: ${ctx.session.bodyType}\nУслуги: ${selectedServicesText}\nДата: ${ctx.session.selectedDate || 'Не выбран'}\nВремя: ${ctx.session.selectedTime || 'Не выбрано'}`;
                await ctx.telegram.sendMessage(ADMIN_CHAT_ID, messageToAdmin, { parse_mode: 'HTML' });
            } catch (error) {
                console.error("Ошибка при отправке сообщения админу:", error);
            }

            await ctx.reply(`Спасибо за заказ!  Вы выбрали:\nТип кузова: ${ctx.session.bodyType}\nУслуги: ${selectedServicesText}`);
            return ;
        }
    }

module.exports = appointmentScene;

// Создаем сцену для стирки ковров

    async (ctx) => {
        await ctx.reply('Укажите размер ковра, (если не знаете напишите "-"):');
        return ctx.wizard.next();
    },
    async (ctx) => {
        // Проверяем, что ctx.message существует и содержит текст
        if (ctx.message && ctx.message.text) {
            ctx.session.size = ctx.message.text;
            await ctx.reply('Укажите ваш адрес:');
            return ctx.wizard.next();
        } else {
            // Если нет текста, отправляем сообщение об ошибке пользователю
            await ctx.reply('Пожалуйста, введите размер ковра текстом.');
            return ctx.scene.leave(); // Выходим из сцены, если ввод неверный
        }
    },
    async (ctx) => {
        // Проверяем, что ctx.message существует и содержит текст
        if (ctx.message && ctx.message.text) {
            ctx.session.address = ctx.message.text;
            await ctx.reply('Укажите ваш номер телефона:');
            return ctx.wizard.next();
        } else {
            // Если нет текста, отправляем сообщение об ошибке пользователю
            await ctx.reply('Пожалуйста, введите ваш адрес текстом.');
            return ctx.scene.leave(); // Выходим из сцены, если ввод неверный
        }
    },
    async (ctx) => {
        // Проверяем, что ctx.message существует и содержит текст
        if (ctx.message && ctx.message.text) {
            ctx.session.number = ctx.message.text;

            const dataString = `Новый заказ на стирку ковра:\nРазмер: ${ctx.session.size}\nАдрес: ${ctx.session.address}\nТелефон: ${ctx.session.number}`;
            try {
                await bot.telegram.sendMessage(ADMIN_CHAT_ID, dataString);
                await ctx.reply('Ваш заказ принят и одобрен, ожидайте звонка');
                return ctx.scene.leave();
            } catch (error) {
                console.error('Ошибка при отправке сообщения администратору:', error);
                await ctx.reply('Произошла ошибка. Не удалось отправить заказ администратору.');
                return ctx.scene.leave();
            }
        } else {
            // Если нет текста, отправляем сообщение об ошибке пользователю
            await ctx.reply('Пожалуйста, введите ваш номер телефона текстом.');
            return ctx.scene.leave(); // Выходим из сцены, если ввод неверный
        }
    }

// Обработчики для кнопок главного меню
bot.action('auto_wash', async (ctx) => {
    ctx.answerCbQuery();
    await ctx.scene.enter('auto_wash');
});

bot.action('carpet_cleaning', async (ctx) => {
    ctx.answerCbQuery();
    await ctx.scene.enter('carpet_cleaning');
});

// Обработчик для callback запросов (кнопки услуг) вне сцены
bot.on('callback_query', async (ctx) => {
    if (ctx.session.__scenes.current === 'auto_wash') {
        // Пропускаем обработку, если находимся в сцене auto_wash, т.к. там своя обработка
        return;
    }
});

bot.launch();
