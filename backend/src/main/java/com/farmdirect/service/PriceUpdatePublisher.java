package com.farmdirect.service;

import com.farmdirect.dto.CropDtos;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import java.io.IOException;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class PriceUpdatePublisher {
  private final List<SseEmitter> clients = new CopyOnWriteArrayList<>();

  public SseEmitter subscribe() {
    SseEmitter emitter = new SseEmitter(0L);
    clients.add(emitter);
    emitter.onCompletion(() -> clients.remove(emitter));
    emitter.onTimeout(() -> clients.remove(emitter));
    emitter.onError(e -> clients.remove(emitter));
    return emitter;
  }

  public void publish(CropDtos.PriceUpdateEvent event) {
    for (SseEmitter emitter : clients) {
      try {
        emitter.send(SseEmitter.event().name("price-update").data(event, MediaType.APPLICATION_JSON));
      } catch (IOException ex) {
        clients.remove(emitter);
      }
    }
  }
}
