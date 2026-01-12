import {describe, expect, test, beforeEach} from "vitest";
import api from "./api.js";

describe('arquivo api.js', () => {

    beforeEach(() => {
        // preciso criar uma global chamada apiGlobal
        global.apiGlobal = {
            mercadopago_public_token: 'APP_USR-4476181467695443-051921-7cdcb3496d0ffe1bc4b87868e9c5b7e2-1186419'
        }
    })

    test('testando criação do token do cartão', async () => {
        const cardDataHydrated = {
            cardNumber: '5381640552718588',
            cardholderName: 'JOAO LENO P S',
            cardExpirationMonth: '03',
            cardExpirationYear: '23',
            securityCode: '467',
            identificationType: 'CPF',
            identificationNumber: '94388261220'
        }
        const response = await api.createCardToken(cardDataHydrated)
        expect(response).toBe(true)
    })

});