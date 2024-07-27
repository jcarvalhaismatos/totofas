import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Card} from "../models/card.model";

// const backendbaseURL = 'http://127.0.0.1:8090/api';
const backendbaseURL = 'https://totofas-668a7c22aec9.herokuapp.com/api';


@Injectable({
  providedIn: 'root'
})
export class TotobolaService {

  constructor(private http: HttpClient) { }

  getCurrentCard() {
    return this.http.get<Card>(`${backendbaseURL}/cards/newest`, {
      headers: {
        'Authorization': 'Token ' + localStorage.getItem('token')
      },
      withCredentials: true
    });
  }

  getCard(cardId: number) {
    return this.http.get<Card>(`${backendbaseURL}/cards/${cardId}`, {
      headers: {
        'Authorization': 'Token ' + localStorage.getItem('token')
      },
      withCredentials: true
    });
  }

  getPastCards() {
    return this.http.get<Card[]>(`${backendbaseURL}/cards/past`, {
      headers: {
        'Authorization': 'Token ' + localStorage.getItem('token')
      },
      withCredentials: true
    });
  }

  placeBet(cardId: number, formData: FormData) {
    return this.http.post(`${backendbaseURL}/cards/${cardId}/bets`, formData, {
      headers: {
        'Authorization': 'Token ' + localStorage.getItem('token')
      },
      withCredentials: true
    }
    );
  }


  setResults(cardId: number, formData: FormData) {
    return this.http.post(`${backendbaseURL}/cards/${cardId}/results`, formData, {
      headers: {
        'Authorization': 'Token ' + localStorage.getItem('token')
      },
      withCredentials: true
    }
    );
  }


  getScores() {
    return this.http.get<any[]>(`${backendbaseURL}/cards/scores`, {
      headers: {
        'Authorization': 'Token ' + localStorage.getItem('token')
      },
      withCredentials: true
    });
  }

  getPlacedCardBet(cardId: number,userId: number) {
    return this.http.get<Card>(`${backendbaseURL}/cards/${cardId}/bets/${userId}`, {
      headers: {
        'Authorization': 'Token ' + localStorage.getItem('token')
      },
      withCredentials: true
    });
  }

  downloadExcel(cardId: number) {
    return this.http.get(`${backendbaseURL}/cards/${cardId}/download`, {
      headers: {
        'Authorization': 'Token ' + localStorage.getItem('token')
      },
      withCredentials: true,
      responseType: 'blob'
    });
  }

  deleteBet(cardId: number, userId: any) {
    return this.http.delete(`${backendbaseURL}/cards/${cardId}/bets/${userId}`, {
      headers: {
        'Authorization': 'Token ' + localStorage.getItem('token')
      },
      withCredentials: true
    });
  }

  deleteLatestBets(userId: number) {
    return this.http.delete(`${backendbaseURL}/users/${userId}/delete-latest-bets`, {
      headers: {
        'Authorization': 'Token ' + localStorage.getItem('token')
      },
      withCredentials: true
    });
  }

  getUsersWithValidBets() {
    return this.http.get<any[]>(`${backendbaseURL}/users-with-valid-bets`, {
      headers: {
        'Authorization': 'Token ' + localStorage.getItem('token')
      },
      withCredentials: true
    });
  }
}
