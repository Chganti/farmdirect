package com.farmdirect.repository;

import com.farmdirect.entity.ChatMessage;
import org.springframework.data.jpa.repository.*;
import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
  @Query("""
      select m from ChatMessage m
      where (m.sender.id = :userA and m.receiver.id = :userB)
         or (m.sender.id = :userB and m.receiver.id = :userA)
      order by m.createdAt asc
      """)
  List<ChatMessage> conversation(Long userA, Long userB);
}
